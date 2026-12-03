import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { categoryService } from "../../services/categoryService";
import { getApiError } from "../../utils/apiError";

import Input from "../../components/Input";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  is_active: true,
};

function generateSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CategoryForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setError("");
    setLoadFailed(false);

    if (!id) {
      setForm(initialForm);
      setLoading(false);
      return;
    }

    setLoading(true);

    categoryService
      .getById(id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;

        setForm({
          name: data.name,
          slug: data.slug,
          description: data.description ?? "",
          is_active: data.is_active,
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getApiError(err));
          setLoadFailed(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  const handleNameChange = (event) => {
    const name = event.target.value;

    setForm((previous) => ({
      ...previous,
      name,
      slug: id ? previous.slug : generateSlug(name),
    }));
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
    };

    try {
      if (id) {
        await categoryService.update(id, payload);
      } else {
        await categoryService.create(payload);
      }

      navigate("/categories");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">
        {id ? "Edit Category" : "Create Category"}
      </h1>

      <ErrorMessage message={error} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <Input
          label="Category Name"
          name="name"
          value={form.name}
          onChange={handleNameChange}
          maxLength={100}
          required
        />

        <Input
          label="Slug"
          name="slug"
          value={form.slug}
          onChange={handleChange}
          maxLength={120}
          required
        />

        <div className="space-y-1">
          <label htmlFor="category-description">Description</label>

          <textarea
            id="category-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className="w-full rounded-lg border border-slate-300 p-3"
          />
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_active"
            checked={form.is_active}
            onChange={handleChange}
          />
          Active category
        </label>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate("/categories")}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={saving || loadFailed}>
            {saving ? "Saving..." : "Save Category"}
          </Button>
        </div>
      </form>
    </div>
  );
}
