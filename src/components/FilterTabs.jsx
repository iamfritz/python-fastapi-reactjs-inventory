export default function FilterTabs({
  options = [],
  value,
  onChange,
  disabled = false,
}) {
  return (
    <div
      role="group"
      aria-label="Filter records"
      className="
        inline-flex flex-wrap gap-1
        rounded-lg bg-slate-100 p-1
      "
    >
      {options.map((option) => {
        const isSelected = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={`
              flex items-center gap-2
              rounded-md px-4 py-2
              text-sm font-medium
              transition-colors
              disabled:opacity-50

              ${
                isSelected
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }
            `}
          >
            {option.label}

            {option.count !== undefined && (
              <span
                className={`
                  rounded-full px-2 py-0.5
                  text-xs

                  ${
                    isSelected
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-200 text-slate-600"
                  }
                `}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
