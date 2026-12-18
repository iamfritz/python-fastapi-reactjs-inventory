import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2 } from "lucide-react";

import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";

import useResource from "../../hooks/useResource";

import Button from "../../components/Button";
import Input from "../../components/Input";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import ConfirmModal from "../../components/ConfirmModal";

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export default function ProductList() {
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [categoryId, setCategoryId] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const submittingRef = useRef(false);

  const params = {
    search,
  };

  if (categoryId !== "") {
    params.category_id = Number(categoryId);
  }

  const { records, loading, error, remove, refresh } = useResource(
    productService,
    params,
  );

  const {
    records: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useResource(categoryService);

  const handleDelete = (product) => {
    if (submittingRef.current) return;

    setSelectedProduct(product);
  };

  const handleConfirm = async () => {
    if (!selectedProduct || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    setDeletingId(selectedProduct.id);

    try {
      await remove(selectedProduct.id);

      setSelectedProduct(null);
    } catch (err) {
      console.error("Unable to delete product:", err);
    } finally {
      setDeletingId(null);

      submittingRef.current = false;
    }
  };

  const handleCancel = () => {
    if (submittingRef.current) return;

    setSelectedProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>

          <p className="text-sm text-slate-500">
            Manage your inventory products
          </p>
        </div>

        <Link
          to="/products/create"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      <ErrorMessage message={error} />

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="Search products..."
              aria-label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={categoriesLoading}
              className="
      rounded-lg border border-slate-300
      bg-white px-3 py-2
    "
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <ErrorMessage message={categoriesError} />
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {[
                    "ID",
                    "Product",
                    "SKU",
                    "Category",
                    "Price",
                    "Stock",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="p-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {records.map((product) => (
                  <tr key={product.id} className="border-t border-slate-100">
                    <td className="p-4">{product.id}</td>

                    <td className="p-4 font-medium">{product.name}</td>

                    <td className="p-4">{product.sku || "—"}</td>

                    <td className="p-4">
                      <span
                        className="
    rounded-full bg-blue-50
    px-3 py-1 text-xs text-blue-700
  "
                      >
                        {product.category?.name || "Uncategorized"}
                      </span>
                    </td>

                    <td className="p-4">
                      {currency.format(Number(product.price))}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          product.stock <= 5
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link
                          to={`/products/${product.id}/edit`}
                          className="rounded-lg bg-slate-100 p-2 text-blue-600"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={16} />
                        </Link>

                        <Button
                          variant="danger"
                          className="!p-2"
                          disabled={deletingId !== null}
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {records.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-500">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <ConfirmModal
          open={Boolean(selectedProduct)}
          title="Delete product?"
          message={`Are you sure you want to delete ${
            selectedProduct?.name || "this product"
          }? This action cannot be undone.`}
          confirmText="Delete Product"
          cancelText="Cancel"
          loadingText="Deleting..."
          variant="danger"
          loading={deletingId !== null}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
