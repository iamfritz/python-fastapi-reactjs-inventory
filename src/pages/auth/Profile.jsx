import { useState } from "react";
import { Navigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";
import { Link } from "react-router-dom";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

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
];

export default function Profile() {
  const { user, updateProfile, loading } = useAuth();

  const [isEditing, setIsEditing] = useState(false);

  const [visibility, setVisibility] = useState({
    current_password: false,
    new_password: false,
    confirm_password: false,
  });

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (loading) {
    return <div className="p-8 text-center">Restoring session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initials = getInitials(user.name);

  const hasChanges =
    form.name.trim() !== user.name || form.email.trim() !== user.email;

  const handleEdit = () => {
    setForm({
      name: user.name,
      email: user.email,
    });

    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setForm({
      name: user.name,
      email: user.email,
    });

    setError("");
    setIsEditing(false);
  };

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

    if (!hasChanges || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
      };

      const updatedUser = await updateProfile(payload);

      setForm({
        name: updatedUser.name,
        email: updatedUser.email,
      });

      setSuccess("Profile updated successfully.");
      setIsEditing(false);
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
        <h1 className="mb-4 text-xl font-bold">My Profile</h1>

        {/* Profile header */}
        <div className="mb-4 border-b border-slate-300 py-3">
          <div className="flex items-center gap-4">
            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-full bg-blue-600
                text-lg font-bold text-white
              "
            >
              {initials}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-gray-900">
                {user.name}
              </h2>

              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                <span className="truncate">{user.email}</span>

                <span
                  className={`
                    rounded-full px-2 py-0.5
                    text-xs font-medium
                    ${
                      user.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }
                  `}
                >
                  {user.is_active ? "Active" : "Inactive"} account
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        <div className="divide-y divide-gray-200">
          {/* User ID */}
          <div className="flex items-center justify-between py-4">
            <span className="text-sm font-medium text-gray-500">User ID</span>

            <span className="text-sm font-semibold text-gray-900">
              #{user.id}
            </span>
          </div>

          {isEditing ? (
            /* Edit mode */
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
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
                    type={field.type}
                    autoComplete={field.autoComplete}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    value={form[field.name]}
                    onChange={handleChange}
                    disabled={saving}
                    required
                    className="
                      w-full rounded-lg border
                      border-slate-300 bg-white
                      px-3 py-2
                      disabled:opacity-50
                    "
                  />
                </div>
              ))}

              <div className="flex items-center justify-end gap-2 py-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="
                    rounded-lg border border-slate-300
                    px-4 py-2 text-sm
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="
                    rounded-lg bg-blue-600
                    px-4 py-2 text-sm text-white
                    hover:bg-blue-700
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          ) : (
            /* View mode */
            <div className="divide-y divide-gray-200">
              <div className="flex items-center justify-between py-4">
                <span className="text-sm font-medium text-gray-500">
                  Full name
                </span>

                <span className="text-sm text-gray-900">{user.name}</span>
              </div>

              <div className="flex items-center justify-between py-4">
                <span className="text-sm font-medium text-gray-500">
                  Email address
                </span>

                <span className="text-sm text-gray-900">{user.email}</span>
              </div>

              <div className="flex items-center justify-between py-4">
                <span className="text-sm font-medium text-gray-500">
                  Account status
                </span>

                <span
                  className={`text-sm font-bold ${
                    user.is_active ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="flex justify-end py-4">
                <Link
                  to="/profile/change-password"
                  className="
    rounded-lg border border-slate-300
    px-4 py-2 text-sm
    hover:bg-slate-200
  "
                >
                  Change Password
                </Link>
                <button
                  type="button"
                  onClick={handleEdit}
                  className="
                    rounded-lg bg-blue-600
                    px-4 py-2 text-sm text-white
                    hover:bg-blue-700
                  "
                >
                  Edit Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
