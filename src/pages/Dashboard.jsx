import { useState, useEffect } from "react";

import {
  Package,
  Layers,
  Users,
  AlertTriangle,
  Boxes,
  Wallet,
} from "lucide-react";

import { productService } from "../services/productService";
import { categoryService } from "../services/categoryService";
import { userService } from "../services/userService";
import { dashboardService } from "../services/dashboardService";

import { getApiError } from "../utils/apiError";

import StatCard from "../components/StatCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      try {
        const config = {
          signal: controller.signal,
        };

        const [productData, categoryData, userData] = await Promise.all([
          productService.getAll({}, config),
          categoryService.getAll({}, config),
          userService.getAll({}, config),
        ]);

        if (controller.signal.aborted) return;

        setProducts(productData);
        setCategories(categoryData);
        setUsers(userData);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getApiError(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, []);

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0,
  );

  const inventoryValue = products.reduce(
    (total, product) => total + Number(product.price) * product.stock,
    0,
  );

  const lowStock = products.filter((product) => product.stock <= 5);

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <p className="text-sm text-slate-500">Overview of your inventory</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={Package}
        />

        <StatCard
          title="Total Categories"
          value={categories.length}
          icon={Layers}
        />

        <StatCard title="Total Users" value={users.length} icon={Users} />

        <StatCard title="Total Stock" value={totalStock} icon={Boxes} />

        <StatCard
          title="Low Stock Products"
          value={lowStock.length}
          icon={AlertTriangle}
        />

        <StatCard
          title="Inventory Value"
          value={currency.format(inventoryValue)}
          icon={Wallet}
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Low Stock Products</h2>

        {lowStock.map((product) => (
          <div
            key={product.id}
            className="flex items-center justify-between border-b border-slate-100 py-3"
          >
            <div>
              <p className="font-medium">{product.name}</p>

              <p className="text-xs text-slate-500">
                {product.sku || "No SKU"}
              </p>
            </div>

            <span className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-700">
              {product.stock} remaining
            </span>
          </div>
        ))}

        {lowStock.length === 0 && (
          <p className="text-sm text-slate-500">
            All products have sufficient stock.
          </p>
        )}
      </section>
    </div>
  );
}
