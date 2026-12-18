import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  name,
  label,
  value,
  onChange,
  autoComplete,
  disabled = false,
  required = true,
  minLength,
  maxLength = 128,
  placeholder = "",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      {/* Label */}
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>

      <div className="relative">
        {/* Password input */}
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          placeholder={placeholder}
          className="
            w-full rounded-lg border
            border-slate-300 bg-white
            px-3 py-2 pr-10
            focus:border-blue-500
            focus:outline-none
            focus:ring-1
            focus:ring-blue-500
            disabled:opacity-50
          "
        />

        {/* Visibility button */}
        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          disabled={disabled}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="
            absolute inset-y-0 right-3
            flex items-center
            text-gray-500 hover:text-gray-700
            disabled:opacity-50
          "
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
