import { useState } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, loading, isAuthenticated } = useAuth();
  const { user } = useAuth();

  if (loading) {
    return <div className="p-8 text-center">Restoring session...</div>;
  }

  const initials = getInitials(user.name);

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
        <div className="mb-4 border-b border-slate-700 py-3">
          <div className="flex items-center gap-4">
            {/* Circle with first letter */}
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold shrink-0">
              {initials}
            </div>

            {/* Name, Email, and Active Status */}
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-gray-900 truncate">
                {user.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-sm text-gray-500">
                <span className="truncate">{user.email}</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                  {user.is_active ? "Active" : "Inactive"} account
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          <div className="py-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">User ID</span>
            <span className="text-sm font-semibold text-gray-900">
              #{user.id}
            </span>
          </div>

          <div className="py-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Full name</span>
            <span className="text-sm text-gray-900">{user.fullName}</span>
          </div>

          <div className="py-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">
              Email address
            </span>
            <span className="text-sm text-gray-900">{user.email}</span>
          </div>

          <div className="py-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">
              Account status
            </span>
            <span className="text-sm font-bold text-green-600">
              {user.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
