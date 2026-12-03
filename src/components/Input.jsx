import { useId } from "react";

export default function Input({ label, id, className = "", ...props }) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium">
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={`
          w-full rounded-lg border border-slate-300
          bg-white px-3 py-2 outline-none
          focus:border-blue-500 focus:ring-2
          focus:ring-blue-100 ${className}
        `}
        {...props}
      />
    </div>
  );
}
