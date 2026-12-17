import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";

const initialForm = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

const fields = [
  {
    name: "current_password",
    label: "Current Password",
    autoComplete: "current-password",
    minLength: 1,
  },
  {
    name: "new_password",
    label: "New Password",
    autoComplete: "new-password",
    minLength: 12,
  },
  {
    name: "confirm_password",
    label: "Confirm New Password",
    autoComplete: "new-password",
    minLength: 12,
  },
];

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordsMatch = form.new_password === form.confirm_password;

  const isDifferentPassword = form.current_password !== form.new_password;

  const isValid =
    form.current_password.length > 0 &&
    form.current_password.length <= 128 &&
    form.new_password.length >= 12 &&
    form.new_password.length <= 128 &&
    passwordsMatch &&
    isDifferentPassword;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    if (!isDifferentPassword) {
      setError("New password must be different.");
      return;
    }

    if (!isValid) {
      setError("Please check your password fields.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        current_password: form.current_password,
        new_password: form.new_password,
      };

      const data = await changePassword(payload);

      setForm(initialForm);

      navigate("/login", {
        replace: true,
        state: {
          message: data.message,
        },
      });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex justify-center p-4">
      <div
        className="
          w-full max-w-md rounded-2xl
          bg-slate-100 p-8 shadow-sm
        "
      >
        <Link to="/profile" className="text-sm text-blue-600">
          Back to Profile
        </Link>

        <h1 className="mt-4 text-xl font-bold">Change Password</h1>

        <p className="mb-6 mt-1 text-sm text-gray-500">
          Update your account password.
        </p>

        {error && (
          <div
            role="alert"
            className="
              mb-4 rounded-lg bg-red-100
              p-3 text-sm text-red-700
            "
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-1 block text-sm font-medium"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={showPassword ? "text" : "password"}
                autoComplete={field.autoComplete}
                minLength={field.minLength}
                maxLength={128}
                value={form[field.name]}
                onChange={handleChange}
                disabled={saving}
                required
                className="
                  w-full rounded-lg border
                  border-slate-300 bg-white
                  px-3 py-2
                "
              />
            </div>
          ))}

          {form.confirm_password && !passwordsMatch && (
            <p className="text-sm text-red-600">Passwords do not match.</p>
          )}

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show passwords
          </label>

          <div
            className="
              rounded-lg bg-amber-50
              p-3 text-sm text-amber-800
            "
          >
            Changing your password will revoke your refresh sessions on all
            devices. You will need to log in again.
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/profile")}
              className="
                rounded-lg border border-slate-300
                px-4 py-2 text-sm
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !isValid}
              className="
                rounded-lg bg-blue-600
                px-4 py-2 text-sm text-white
                hover:bg-blue-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {saving ? "Changing..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
