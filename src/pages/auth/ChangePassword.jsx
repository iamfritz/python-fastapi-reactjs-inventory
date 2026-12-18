import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";

import PasswordInput from "../../components/PasswordInput";
import PasswordStrength from "../../components/PasswordStrength";
import ConfirmModal from "../../components/ConfirmModal";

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
  const [showConfirm, setShowConfirm] = useState(false);

  const submittingRef = useRef(false);

  // Form validation
  const passwordsMatch = form.new_password === form.confirm_password;

  const isDifferentPassword = form.current_password !== form.new_password;

  const isValid =
    form.current_password.length > 0 &&
    form.current_password.length <= 128 &&
    form.new_password.length >= 12 &&
    form.new_password.length <= 128 &&
    passwordsMatch &&
    isDifferentPassword;

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Validate and open confirmation modal
  const handleSubmit = (event) => {
    event.preventDefault();

    if (saving || submittingRef.current) return;

    setError("");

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

    setShowConfirm(true);
  };

  // Submit API request after confirmation
  const handleConfirm = async () => {
    if (saving || submittingRef.current || !isValid) {
      return;
    }

    submittingRef.current = true;

    setSaving(true);
    setError("");

    try {
      const payload = {
        current_password: form.current_password,
        new_password: form.new_password,
      };

      const data = await changePassword(payload);

      setShowConfirm(false);
      setForm(initialForm);

      navigate("/login", {
        replace: true,
        state: {
          message: data.message,
        },
      });
    } catch (err) {
      setShowConfirm(false);
      setError(getApiError(err));
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  // Cancel confirmation without clearing form
  const handleCancel = () => {
    if (saving || submittingRef.current) return;

    setShowConfirm(false);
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

        {/* API error message */}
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
          {/* Reusable password fields */}
          {fields.map((field) => (
            <div key={field.name}>
              <PasswordInput
                name={field.name}
                label={field.label}
                value={form[field.name]}
                onChange={handleChange}
                autoComplete={field.autoComplete}
                minLength={field.minLength}
                maxLength={128}
                disabled={saving}
              />

              {/* Display strength only for new password */}
              {field.name === "new_password" && (
                <PasswordStrength password={form.new_password} />
              )}
            </div>
          ))}

          {/* Password confirmation validation */}
          {form.confirm_password && !passwordsMatch && (
            <p className="text-sm text-red-600">Passwords do not match.</p>
          )}

          {form.new_password && !isDifferentPassword && (
            <p className="text-sm text-red-600">
              New password must be different.
            </p>
          )}

          {/* Security notice */}
          <div
            className="
              rounded-lg bg-amber-50
              p-3 text-sm text-amber-800
            "
          >
            Changing your password will revoke your refresh sessions on all
            devices. You will need to log in again.
          </div>

          {/* Form buttons */}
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

        {/* Reusable confirmation modal */}
        <ConfirmModal
          open={showConfirm}
          title="Change your password?"
          message="Your refresh sessions on all devices will be revoked. You will need to log in again using your new password."
          confirmText="Change Password"
          cancelText="Cancel"
          loadingText="Changing..."
          variant="warning"
          loading={saving}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
