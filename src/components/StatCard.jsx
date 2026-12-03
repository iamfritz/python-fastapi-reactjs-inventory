export default function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{title}</span>

        {Icon && <Icon className="h-5 w-5 text-blue-600" />}
      </div>

      <div className="mt-3 text-3xl font-bold">{value}</div>
    </div>
  );
}
