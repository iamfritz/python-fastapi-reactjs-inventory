import { useState, useRef } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  FolderTree,
  Users,
  UserRound,
  LogOut,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import { getApiError } from "../utils/apiError";

import ConfirmModal from "../components/ConfirmModal";
import ErrorMessage from "../components/ErrorMessage";

const menuItems = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Products",
    path: "/products",
    icon: Package,
  },
  {
    label: "Categories",
    path: "/categories",
    icon: FolderTree,
  },
  {
    label: "Users",
    path: "/users",
    icon: Users,
  },
  {
    label: "Profile",
    path: "/profile",
    icon: UserRound,
  },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showConfirm, setShowConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [actionError, setActionError] = useState("");

  const submittingRef = useRef(false);

  const handleLogoutClick = () => {
    if (loggingOut || submittingRef.current) return;

    setActionError("");
    setShowConfirm(true);
  };

  const handleConfirmLogout = async () => {
    if (loggingOut || submittingRef.current) return;

    submittingRef.current = true;

    setLoggingOut(true);
    setActionError("");

    try {
      await logout();

      setShowConfirm(false);

      navigate("/login", {
        replace: true,
      });
    } catch (err) {
      setActionError(getApiError(err));
      setShowConfirm(false);
    } finally {
      setLoggingOut(false);
      submittingRef.current = false;
    }
  };

  const handleCancelLogout = () => {
    if (loggingOut || submittingRef.current) return;

    setShowConfirm(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside
        className="
          flex w-64 shrink-0 flex-col
          border-r border-slate-200
          bg-white
        "
      >
        {/* Application title */}
        <div className="border-b border-slate-200 p-5">
          <h1 className="text-xl font-bold">Inventory System</h1>

          <p className="text-xs text-slate-500">Management Dashboard</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3
                   rounded-lg px-3 py-2
                   text-sm font-medium ${
                     isActive
                       ? "bg-blue-50 text-blue-700"
                       : "text-slate-600 hover:bg-slate-100"
                   }`
                }
              >
                <Icon size={18} />

                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Authenticated user */}
        <div className="border-t border-slate-200 p-4">
          <div className="mb-4">
            <p className="font-semibold">{user?.name}</p>

            <p className="break-all text-xs text-slate-500">{user?.email}</p>
          </div>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogoutClick}
            className="
              flex w-full items-center gap-3
              rounded-lg px-3 py-2
              text-sm text-red-600
              hover:bg-red-50
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <LogOut size={18} />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 p-6">
        <ErrorMessage message={actionError} />

        <Outlet />
      </main>

      {/* Logout confirmation */}
      <ConfirmModal
        open={showConfirm}
        title="Log out?"
        message="Are you sure you want to log out of your account?"
        confirmText="Logout"
        cancelText="Cancel"
        loadingText="Logging out..."
        variant="warning"
        loading={loggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />
    </div>
  );
}
