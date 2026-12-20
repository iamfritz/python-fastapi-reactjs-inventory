export default function UserStatus({ isActive }) {
  const statusText = isActive ? "Active" : "Inactive";

  const statusClass = isActive
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-700";

  const dotClass = isActive ? "bg-green-500" : "bg-red-500";

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-medium
        ${statusClass}
      `}
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />

      {statusText}
    </span>
  );
}
