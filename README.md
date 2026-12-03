# Inventory Management System — Frontend

A responsive inventory administration interface built with React, Vite, Tailwind CSS, and Axios, connected to a Python FastAPI REST API backed by MySQL.

## Features

- Dashboard with product, category, user, stock, low-stock, and inventory value statistics
- Product, category, and user CRUD interfaces
- Product-category assignment and category filtering
- Debounced search and active/inactive category filtering
- Quick stock adjustment and category status updates
- Reusable API services, custom hooks, and UI components
- Loading states, API validation messages, and delete confirmation
- Responsive navigation with React Router

## Technology stack

React, JavaScript/JSX, Vite, Tailwind CSS v4, Axios, React Router, Lucide React, pnpm.

## Project structure

```text
frontend/
├── src/
│   ├── api/axios.js
│   ├── services/
│   │   ├── crudService.js
│   │   ├── productService.js
│   │   ├── categoryService.js
│   │   └── userService.js
│   ├── hooks/
│   │   ├── useResource.js
│   │   └── useDebounce.js
│   ├── components/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Loading.jsx
│   │   ├── ErrorMessage.jsx
│   │   └── StatCard.jsx
│   ├── layouts/DashboardLayout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── products/
│   │   │   ├── ProductList.jsx
│   │   │   └── ProductForm.jsx
│   │   ├── categories/
│   │   │   ├── CategoryList.jsx
│   │   │   └── CategoryForm.jsx
│   │   └── users/
│   │       ├── UserList.jsx
│   │       └── UserForm.jsx
│   ├── utils/apiError.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── vite.config.js
└── README.md
```

The dashboard statistics API may also have a dedicated service depending on the final implementation.

## Local installation

### Prerequisites

- Node.js 22.12+ or Node.js 24 LTS recommended (check the installed Vite version's requirements)
- pnpm
- Running FastAPI backend and MySQL database

From the frontend directory:

```bash
pnpm install
```

Create `.env` in the frontend root (or copy `.env.example` if available):

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

Vite exposes `VITE_` variables to the browser. Never put passwords or private API keys in them. Restart Vite after changing environment variables.

Start the backend using its README instructions, then start the frontend:

```bash
pnpm dev
```

Open http://localhost:5173. The backend must allow this origin in its CORS configuration.

## Application routes

| Route | Page |
|---|---|
| `/` | Inventory dashboard |
| `/products` | Product list |
| `/products/create` | Create product |
| `/products/:id/edit` | Edit product |
| `/categories` | Category list |
| `/categories/create` | Create category |
| `/categories/:id/edit` | Edit category |
| `/users` | User list |
| `/users/create` | Create user |
| `/users/:id/edit` | Edit user |

## API integration

The shared Axios instance reads `VITE_API_URL`. Resource services encapsulate HTTP operations, while `useResource` manages record fetching, loading, errors, deletion, and refresh. `useDebounce` reduces unnecessary search requests.

```javascript
const products = await productService.getAll({
  search: 'keyboard',
  category_id: 1,
})

await productService.patch(1, { stock: 15 })
```

Product forms send a numeric category ID or `null`, and preserve decimal price strings when submitting to FastAPI. Product tables display the nested category name or `Uncategorized`.

## Application architecture

```mermaid
flowchart TD
    A[React pages and components] --> B[Custom hooks and API services]
    B --> C[Axios HTTP client]
    C --> D[FastAPI REST API]
    D --> E[SQLAlchemy ORM]
    E --> F[(MySQL)]
```

## Build and preview

```bash
pnpm build
pnpm preview
```

The production build is generated in `dist/`. Vite preview normally runs on port 4173; allow its origin in backend CORS if testing API requests from preview.

For deployment, configure the production API URL before building, use HTTPS, and configure the frontend host to serve `index.html` for client-side routes. Do not publish the application against an unauthenticated public backend.

## Troubleshooting

| Problem | Suggested check |
|---|---|
| Axios network error | Confirm FastAPI is running on port 8000 |
| CORS error | Verify the exact frontend origin is allowed by FastAPI |
| 404 response | Check `VITE_API_URL` and plural resource paths |
| 422 response | Compare submitted fields with the API schema |
| 409 response | Check duplicate SKU, slug, or email |
| Native binding error | Check Node architecture/version and reinstall optional dependencies using pnpm |
| Tailwind styles missing | Check the `@tailwindcss/vite` plugin and `@import "tailwindcss";` |
| `useResource` returns undefined | Ensure the hook returns its state and methods at function scope |

For a native dependency installation issue on Windows, stop Vite and try:

```powershell
Remove-Item -Recurse -Force node_modules
pnpm install --force
pnpm dev
```

Keep the existing lockfile initially and avoid mixing npm and pnpm. If the error persists, identify the failing native package from its traceback.

## Testing

Verify dashboard statistics, CRUD, search, category filters, stock updates, loading and error states, and persistence after restarting the frontend and backend. Check that product categories are preselected on edit and that deleting a category preserves its products. The project owner reported passing all Lesson 10 assessment areas and all 21 relationship checks; automated browser test coverage is not established.

## Roadmap

- JWT authentication and protected routes
- Role-based access control
- Pagination and sorting
- Product images and file uploads
- Automated tests and production deployment

The current user module manages records only; it does not provide login or access control.
