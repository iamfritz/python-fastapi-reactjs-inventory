import { useState, useRef } from "react";
import { Link } from "react-router-dom";

import { userService } from "../../services/userService";

import useResource from "../../hooks/useResource";
import useAuth from "../../hooks/useAuth";

import { getApiError } from "../../utils/apiError";

import Input from "../../components/Input";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import ConfirmModal from "../../components/ConfirmModal";
import UserStatus from "../../components/UserStatus";

import { Users, UserCheck, UserX } from "lucide-react";

import StatCard from "../../components/StatCard";
import useUserStats from "../../hooks/useUserStats";
import FilterTabs from "../../components/FilterTabs";

const modalConfig = {
  delete: {
    title: "Delete user?",
    confirmText: "Delete User",
    loadingText: "Deleting...",
    variant: "danger",
  },

  activate: {
    title: "Activate user?",
    confirmText: "Activate User",
    loadingText: "Activating...",
    variant: "primary",
  },

  deactivate: {
    title: "Deactivate user?",
    confirmText: "Deactivate User",
    loadingText: "Deactivating...",
    variant: "warning",
  },
};

export default function UserList() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [busy, setBusy] = useState(false);

  const [selectedAction, setSelectedAction] = useState(null);

  const [actionError, setActionError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

  const submittingRef = useRef(false);

  const { records, loading, error, refresh, remove } = useResource(
    userService,
    {
      search,

      is_active: statusFilter === "" ? undefined : statusFilter === "true",
    },
  );

  const {
    stats,
    loading: statsLoading,
    error: statsError,
    refresh: refreshStats,
  } = useUserStats();

  const statusOptions = [
    {
      label: "All",
      value: "",
      count: stats.total_users,
    },
    {
      label: "Active",
      value: "true",
      count: stats.active_users,
    },
    {
      label: "Inactive",
      value: "false",
      count: stats.inactive_users,
    },
  ];

  // Open delete confirmation
  const handleDelete = (user) => {
    if (busy || submittingRef.current) return;

    setActionError("");
    setSuccessMessage("");

    if (user.id === currentUser?.id) {
      setActionError("You cannot delete your own account.");

      return;
    }

    setSelectedAction({
      type: "delete",
      user,
    });
  };

  // Open status confirmation
  const handleStatusClick = (user) => {
    if (busy || submittingRef.current) return;

    setActionError("");
    setSuccessMessage("");

    if (user.id === currentUser?.id) {
      setActionError("You cannot change your own account status.");

      return;
    }

    setSelectedAction({
      type: user.is_active ? "deactivate" : "activate",

      user,
    });
  };

  // Execute selected action
  const handleConfirm = async () => {
    if (!selectedAction || busy || submittingRef.current) {
      return;
    }

    const { type, user } = selectedAction;

    if (user.id === currentUser?.id) {
      setActionError("You cannot perform this action on your own account.");

      setSelectedAction(null);

      return;
    }

    submittingRef.current = true;

    setBusy(true);
    setActionError("");
    setSuccessMessage("");

    try {
      if (type === "delete") {
        await remove(user.id);

        setSuccessMessage(`${user.name} was deleted successfully.`);

        await refreshStats();
      } else {
        const isActive = type === "activate";

        await userService.updateStatus(user.id, isActive);

        await refresh();

        setSuccessMessage(
          `${user.name} was ${
            isActive ? "activated" : "deactivated"
          } successfully.`,
        );
      }

      await refreshStats();

      setSelectedAction(null);
    } catch (err) {
      setActionError(getApiError(err));
      setSelectedAction(null);
    } finally {
      setBusy(false);
      submittingRef.current = false;
    }
  };

  // Cancel selected action
  const handleCancel = () => {
    if (busy || submittingRef.current) return;

    setSelectedAction(null);
  };

  const config = selectedAction
    ? modalConfig[selectedAction.type]
    : modalConfig.delete;

  const getModalMessage = () => {
    if (!selectedAction) return "";

    const { type, user } = selectedAction;

    switch (type) {
      case "delete":
        return (
          `Are you sure you want to delete "${user.name}"? ` +
          "This action cannot be undone."
        );

      case "activate":
        return (
          `Activate "${user.name}"? ` +
          "This user will be able to log in again."
        );

      case "deactivate":
        return (
          `Deactivate "${user.name}"? ` +
          "All refresh sessions will be revoked, " +
          "and access to protected APIs will be blocked."
        );

      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>

          <p className="text-sm text-slate-500">
            Manage user accounts and account status.
          </p>
        </div>

        <Link
          to="/users/create"
          className="
            rounded-lg bg-blue-600
            px-4 py-2 text-sm
            font-medium text-white
            hover:bg-blue-700
          "
        >
          Add User
        </Link>
      </div>

      {/* Errors */}
      <ErrorMessage message={actionError || error} />

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="
            rounded-lg border border-green-200
            bg-green-50 p-3
            text-sm text-green-700
          "
        >
          {successMessage}
        </div>
      )}

      <ErrorMessage message={statsError} />

      {statsLoading ? (
        <Loading />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            title="Total Users"
            value={stats.total_users}
            icon={Users}
          />

          <StatCard
            title="Active Users"
            value={stats.active_users}
            icon={UserCheck}
          />

          <StatCard
            title="Inactive Users"
            value={stats.inactive_users}
            icon={UserX}
          />
        </div>
      )}

      {/* Search and status filter */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex-1">
          <Input
            name="search"
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <FilterTabs
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          disabled={busy}
        />
      </div>

      {/* User records */}
      {loading ? (
        <Loading />
      ) : (
        <div
          className="
          overflow-x-auto rounded-xl
          border border-slate-200 bg-white
        "
        >
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-3 text-left">ID</th>

                <th className="p-3 text-left">Name</th>

                <th className="p-3 text-left">Email</th>

                <th className="p-3 text-left">Status</th>

                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {records.map((user) => {
                const isCurrentUser = user.id === currentUser?.id;

                return (
                  <tr
                    key={user.id}
                    className="
                      border-t border-slate-200
                      hover:bg-slate-50
                    "
                  >
                    <td className="p-3">{user.id}</td>

                    <td className="p-3">
                      <div className="font-medium">{user.name}</div>

                      {isCurrentUser && (
                        <span
                          className="
                          text-xs text-blue-600
                        "
                        >
                          Current User
                        </span>
                      )}
                    </td>

                    <td className="p-3">{user.email}</td>

                    {/* Account status */}
                    <td className="p-3">
                      <UserStatus isActive={user.is_active} />
                    </td>

                    {/* Actions */}
                    <td className="p-3">
                      <div
                        className="
                        flex items-center
                        justify-end gap-2
                      "
                      >
                        <Link
                          to={`/users/${user.id}/edit`}
                          className="
                            font-medium text-blue-600
                            hover:text-blue-800
                          "
                        >
                          Edit
                        </Link>

                        {/* Activate / Deactivate */}
                        <button
                          type="button"
                          disabled={busy || isCurrentUser}
                          onClick={() => handleStatusClick(user)}
                          className={`
                            rounded-lg border
                            px-3 py-2 text-xs
                            font-medium

                            disabled:cursor-not-allowed
                            disabled:opacity-50

                            ${
                              user.is_active
                                ? "border-amber-300 text-amber-700 hover:bg-amber-50"
                                : "border-green-300 text-green-700 hover:bg-green-50"
                            }
                          `}
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>

                        {/* Delete */}
                        <Button
                          variant="danger"
                          disabled={busy || isCurrentUser}
                          onClick={() => handleDelete(user)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Empty state */}
              {records.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="
                      p-8 text-center
                      text-slate-500
                    "
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Shared confirmation modal */}
      <ConfirmModal
        open={Boolean(selectedAction)}
        title={config.title}
        message={getModalMessage()}
        confirmText={config.confirmText}
        cancelText="Cancel"
        loadingText={config.loadingText}
        variant={config.variant}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </div>
  );
}
