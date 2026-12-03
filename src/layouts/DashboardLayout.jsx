import { NavLink, Outlet } from "react-router-dom";

import { LayoutDashboard, Package, Layers, Users } from "lucide-react";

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
    icon: Layers,
  },
  {
    label: "Users",
    path: "/users",
    icon: Users,
  },
];

export default function DashboardLayout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-slate-900 p-4 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
        <div className="mb-8 px-3">
          <h1 className="text-xl font-bold">Inventory</h1>

          <p className="text-xs text-slate-400">Management System</p>
        </div>

        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {menuItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) => `
                flex items-center gap-3 rounded-lg
                px-3 py-3 text-sm transition-colors
                ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }
              `}
            >
              <Icon size={18} />

              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">Admin Dashboard</span>

            <span className="text-sm text-slate-500">Development</span>
          </div>
        </header>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
