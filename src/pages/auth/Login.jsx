import { useState } from "react";

import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";

import { LockKeyhole, Eye, EyeOff } from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, loading, isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const successMessage = location.state?.message;

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      const from = location.state?.from?.pathname || "/";

      navigate(from, { replace: true });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Restoring session...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div
      className="
      min-h-screen bg-slate-100
      flex items-center justify-center p-4
    "
    >
      <div
        className="
        w-full max-w-md rounded-2xl
        bg-white p-8 shadow-sm
      "
      >
        <div className="mb-6">
          <div
            className="
            mb-4 flex h-12 w-12 items-center
            justify-center rounded-xl
            bg-blue-600 text-white
          "
          >
            <LockKeyhole size={24} />
          </div>

          <h1 className="text-2xl font-bold">Welcome back</h1>

          <p className="mt-1 text-slate-500">
            Sign in to your Inventory System
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="
              mb-4 rounded-lg bg-red-50
              p-3 text-sm text-red-700
            "
          >
            {error}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="
      mb-4 rounded-lg bg-green-100
      p-3 text-sm text-green-700
    "
          >
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
              className="
                w-full rounded-lg border
                border-slate-300 px-3 py-2
              "
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              required
              className="
                w-full rounded-lg border
                border-slate-300 px-3 py-2
              "
            />
          </div>
          <div clasName="align-right">
            <label className="text-sm font-medium">
              <input
                className="mr-2"
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show Password
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="
              w-full rounded-lg bg-blue-600
              py-3 font-medium text-white
              hover:bg-blue-700
              disabled:opacity-50
            "
          >
            {saving ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-blue-600">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
