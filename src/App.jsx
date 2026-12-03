import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";

import ProductList from "./pages/products/ProductList";
import ProductForm from "./pages/products/ProductForm";

import CategoryList from "./pages/categories/CategoryList";
import CategoryForm from "./pages/categories/CategoryForm";

import UserList from "./pages/users/UserList";
import UserForm from "./pages/users/UserForm";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="products" element={<ProductList />} />

          <Route path="products/create" element={<ProductForm />} />

          <Route path="products/:id/edit" element={<ProductForm />} />

          <Route path="categories" element={<CategoryList />} />

          <Route path="categories/create" element={<CategoryForm />} />

          <Route path="categories/:id/edit" element={<CategoryForm />} />

          <Route path="users" element={<UserList />} />

          <Route path="users/create" element={<UserForm />} />

          <Route path="users/:id/edit" element={<UserForm />} />

          <Route path="*" element={<h1>Page not found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
