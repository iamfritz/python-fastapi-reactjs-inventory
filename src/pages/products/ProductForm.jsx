import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import useResource from "../../hooks/useResource";
import { getApiError } from "../../utils/apiError";

import Button from "../../components/Button";
import Input from "../../components/Input";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";

const initialForm = {
  name: "",
  sku: "",
  description: "",
  price: "",
  stock: "0",
  category_id: "",
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  const {
    records: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useResource(categoryService);

  useEffect(() => {
    const controller = new AbortController();

    setError("");
    setLoadFailed(false);

    if (!id) {
      setForm(initialForm);
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);

      try {
        const product = await productService.getById(id, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setForm({
          name: product.name,
          sku: product.sku ?? "",
          description: product.description ?? "",
          price: String(product.price),
          stock: String(product.stock),
          category_id: product.category_id ? String(product.category_id) : "",
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getApiError(err));
          setLoadFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || null,
      description: form.description.trim() || null,
      price: form.price,
      stock: Number(form.stock),

      category_id: form.category_id ? Number(form.category_id) : null,
    };

    try {
      if (isEdit) {
        await productService.update(id, payload);
      } else {
        await productService.create(payload);
      }

      navigate("/products");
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
        {isEdit ? "Edit Product" : "Create Product"}
      </h1>

      <ErrorMessage message={error} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <Input
          label="Product Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          required
        />

        <Input
          label="SKU"
          name="sku"
          value={form.sku}
          onChange={handleChange}
          maxLength={50}
        />
        <div className="space-y-1">
          <label htmlFor="category_id" className="block text-sm font-medium">
            Category
          </label>

          <select
            id="category_id"
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            disabled={categoriesLoading || saving}
            className="
      w-full rounded-lg border
      border-slate-300 bg-white
      px-3 py-2 outline-none
      focus:border-blue-500
    "
          >
            <option value="">
              {categoriesLoading ? "Loading categories..." : "Select category"}
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {!category.is_active ? " (Inactive)" : ""}
              </option>
            ))}
          </select>

          <ErrorMessage message={categoriesError} />
        </div>

        <div className="space-y-1">
          <label htmlFor="description" className="text-sm font-medium">
            Description
          </label>

          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 p-3"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Price"
            name="price"
            type="number"
            min="0.01"
            max="99999999.99"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />

          <Input
            label="Stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            required
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate("/products")}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={
              saving ||
              loadFailed ||
              categoriesLoading ||
              Boolean(categoriesError)
            }
          >
            {saving ? "Saving..." : "Save Product"}
          </Button>
        </div>
      </form>
    </div>
  );
}
