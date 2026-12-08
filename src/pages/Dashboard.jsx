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
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      try {
        const config = {
          signal: controller.signal,
        };

        const [statsData, productData] = await Promise.all([
          dashboardService.getStats(config),
          productService.getAll({}, config),
        ]);

        if (controller.signal.aborted) return;

        setStats(statsData);

        setLowStock(productData.filter((product) => product.stock <= 5));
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

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!stats) {
    return <ErrorMessage message="Dashboard data unavailable." />;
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
          value={stats.total_products}
          icon={Package}
        />

        <StatCard
          title="Total Categories"
          value={stats.total_categories}
          icon={Layers}
        />

        <StatCard title="Total Users" value={stats.total_users} icon={Users} />

        <StatCard title="Total Stock" value={stats.total_stock} icon={Boxes} />

        <StatCard
          title="Low Stock Products"
          value={stats.low_stock_products}
          icon={AlertTriangle}
        />

        <StatCard
          title="Inventory Value"
          value={currency.format(Number(stats.inventory_value))}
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
