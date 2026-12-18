import { useState, useRef } from "react";
import { Link } from "react-router-dom";

import { categoryService } from "../../services/categoryService";
import useResource from "../../hooks/useResource";

import Input from "../../components/Input";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import ConfirmModal from "../../components/ConfirmModal";

export default function CategoryList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const submittingRef = useRef(false);

  const params = { search };

  if (status !== "") {
    params.is_active = status === "true";
  }

  const { records, loading, error, remove, refresh } = useResource(
    categoryService,
    params,
  );

  const handleToggle = async (category) => {
    setBusy(true);
    setActionError("");

    try {
      await categoryService.patch(category.id, {
        is_active: !category.is_active,
      });

      refresh();
    } catch (err) {
      setActionError(
        err.response?.data?.detail?.toString() || "Unable to update category.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (category) => {
    if (busy || submittingRef.current) return;

    setActionError("");
    setSelectedCategory(category);
  };

  const handleConfirm = async () => {
    if (!selectedCategory || busy || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    setBusy(true);
    setDeletingId(selectedCategory.id);
    setActionError("");

    try {
      await remove(selectedCategory.id);

      setSelectedCategory(null);
    } catch (err) {
      setActionError(
        err.response?.data?.detail?.toString() || "Unable to delete category.",
      );

      setSelectedCategory(null);
    } finally {
      setBusy(false);
      setDeletingId(null);

      submittingRef.current = false;
    }
  };

  const handleCancel = () => {
    if (submittingRef.current) return;

    setSelectedCategory(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>

        <Link
          to="/categories/create"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Add Category
        </Link>
      </div>

      <ErrorMessage message={error || actionError} />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search categories..."
          aria-label="Search categories"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter category status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["Name", "Slug", "Status", "Actions"].map((heading) => (
                  <th key={heading} className="p-4">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {records.map((category) => (
                <tr key={category.id} className="border-t border-slate-100">
                  <td className="p-4 font-medium">{category.name}</td>

                  <td className="p-4">{category.slug}</td>

                  <td className="p-4">
                    <button
                      disabled={busy}
                      onClick={() => handleToggle(category)}
                      className={`rounded-full px-3 py-1 text-xs ${
                        category.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {category.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/categories/${category.id}/edit`}
                        className="text-blue-600"
                      >
                        Edit
                      </Link>

                      <Button
                        variant="danger"
                        className="!p-2"
                        disabled={busy || deletingId !== null}
                        onClick={() => handleDelete(category)}
                        aria-label={`Delete ${category.name}`}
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
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={Boolean(selectedCategory)}
        title="Delete category?"
        message={`Are you sure you want to delete "${
          selectedCategory?.name || "this category"
        }"? Associated products will become uncategorized. This action cannot be undone.`}
        confirmText="Delete Category"
        cancelText="Cancel"
        loadingText="Deleting..."
        variant="danger"
        loading={deletingId !== null}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </div>
  );
}
