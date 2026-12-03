export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-slate-200 text-slate-800 hover:bg-slate-300",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      type={type}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-lg px-4 py-2 text-sm font-medium
        transition-colors disabled:opacity-50
        ${variants[variant]} ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
