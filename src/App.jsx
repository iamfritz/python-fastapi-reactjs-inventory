import { BrowserRouter, Routes, Route } from "react-router-dom";

import AuthProvider from "./context/AuthProvider.jsx";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/auth/Profile";

import Dashboard from "./pages/Dashboard";

import ProductList from "./pages/products/ProductList";
import ProductForm from "./pages/products/ProductForm";

import CategoryList from "./pages/categories/CategoryList";
import CategoryForm from "./pages/categories/CategoryForm";

import UserList from "./pages/users/UserList";
import UserForm from "./pages/users/UserForm";

import ChangePassword from "./pages/auth/ChangePassword";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />

              <Route path="products" element={<ProductList />} />

              <Route path="products/create" element={<ProductForm />} />

              <Route path="products/:id/edit" element={<ProductForm />} />

              <Route path="categories" element={<CategoryList />} />

              <Route path="categories/create" element={<CategoryForm />} />

              <Route path="categories/:id/edit" element={<CategoryForm />} />

              <Route path="profile" element={<Profile />} />
              <Route
                path="profile/change-password"
                element={<ChangePassword />}
              />

              <Route path="users" element={<UserList />} />

              <Route path="users/create" element={<UserForm />} />

              <Route path="users/:id/edit" element={<UserForm />} />
            </Route>
          </Route>

          <Route path="*" element={<div>Page not found.</div>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
