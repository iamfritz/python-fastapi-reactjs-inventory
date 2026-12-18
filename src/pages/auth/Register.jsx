import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";

import PasswordInput from "../../components/PasswordInput";
import PasswordStrength from "../../components/PasswordStrength";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      navigate("/login", { replace: true });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      autoComplete: "name",
      minLength: 2,
      maxLength: 100,
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      autoComplete: "email",
      maxLength: 255,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      autoComplete: "new-password",
      minLength: 12,
      maxLength: 128,
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      type: "password",
      autoComplete: "new-password",
      minLength: 12,
      maxLength: 128,
    },
  ];

  return (
    <div
      className="
      min-h-screen flex items-center
      justify-center bg-slate-100 p-4
    "
    >
      <div
        className="
        w-full max-w-md rounded-2xl
        bg-white p-8 shadow-sm
      "
      >
        <h1 className="text-2xl font-bold">Create an account</h1>

        <p className="mb-6 mt-1 text-slate-500">
          Register for the Inventory System
        </p>

        {error && (
          <div
            role="alert"
            className="
              mb-4 rounded-lg bg-red-50
              p-3 text-red-700
            "
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              {field.type === "password" ? (
                <>
                  <PasswordInput
                    name={field.name}
                    label={field.label}
                    value={form[field.name]}
                    onChange={handleChange}
                    autoComplete={field.autoComplete}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    required
                  />

                  {field.name === "password" && (
                    <PasswordStrength password={form.password} />
                  )}
                </>
              ) : (
                <>
                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    value={form[field.name]}
                    onChange={handleChange}
                    required
                    className="
            w-full rounded-lg border
            border-slate-300 px-3 py-2
          "
                  />
                </>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="
              w-full rounded-lg bg-blue-600
              py-3 text-white
              disabled:opacity-50
            "
          >
            {saving ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
