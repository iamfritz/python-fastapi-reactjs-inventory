import { useState } from "react";
import { Link } from "react-router-dom";

import { userService } from "../../services/userService";
import useResource from "../../hooks/useResource";

import Input from "../../components/Input";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";

export default function UserList() {
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const { records, loading, error, remove } = useResource(userService, {
    search,
  });

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name}?`)) {
      return;
    }

    setBusy(true);

    try {
      await remove(user.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users</h1>

        <Link
          to="/users/create"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Add User
        </Link>
      </div>

      <ErrorMessage message={error} />

      <div className="max-w-sm">
        <Input
          placeholder="Search users..."
          aria-label="Search users"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {records.map((user) => (
                <tr key={user.id} className="border-t border-slate-100">
                  <td className="p-4">{user.id}</td>

                  <td className="p-4 font-medium">{user.name}</td>

                  <td className="p-4">{user.email}</td>

                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/users/${user.id}/edit`}
                        className="text-blue-600"
                      >
                        Edit
                      </Link>

                      <Button
                        variant="danger"
                        disabled={busy}
                        onClick={() => handleDelete(user)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
