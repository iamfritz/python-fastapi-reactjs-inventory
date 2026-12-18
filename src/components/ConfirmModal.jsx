import { useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";

import {
  AlertTriangle,
  ShieldAlert,
  Info,
  Trash2,
  X,
  LoaderCircle,
} from "lucide-react";

const variants = {
  primary: {
    icon: Info,
    iconClass: "bg-blue-100 text-blue-600",
    buttonClass: "bg-blue-600 hover:bg-blue-700",
  },

  warning: {
    icon: ShieldAlert,
    iconClass: "bg-amber-100 text-amber-600",
    buttonClass: "bg-amber-600 hover:bg-amber-700",
  },

  danger: {
    icon: Trash2,
    iconClass: "bg-red-100 text-red-600",
    buttonClass: "bg-red-600 hover:bg-red-700",
  },

  default: {
    icon: AlertTriangle,
    iconClass: "bg-slate-100 text-slate-600",
    buttonClass: "bg-slate-600 hover:bg-slate-700",
  },
};

export default function ConfirmModal({
  open = false,
  title = "Are you sure?",
  message = "Do you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  loadingText = "Processing...",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  const titleId = useId();
  const messageId = useId();

  const config = variants[variant] || variants.default;
  const Icon = config.icon;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        cancelRef.current?.focus();
      }
    } else if (dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  const handleCancel = () => {
    if (loading) return;

    onCancel?.();
  };

  const handleEscape = (event) => {
    event.preventDefault();

    handleCancel();
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      handleCancel();
    }
  };

  const handleConfirm = () => {
    if (loading) return;

    onConfirm?.();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      onCancel={handleEscape}
      onClick={handleBackdropClick}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      aria-busy={loading}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        rounded-2xl border-0
        bg-white p-0 text-slate-900
        shadow-xl
        backdrop:bg-black/50
      "
    >
      <div className="relative p-6">
        {/* Close button */}
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          aria-label="Close confirmation modal"
          className="
            absolute right-4 top-4
            text-slate-400
            hover:text-slate-700
            disabled:opacity-50
          "
        >
          <X size={20} />
        </button>

        {/* Modal icon */}
        <div className="mb-4 flex justify-center">
          <div
            className={`
              flex h-14 w-14
              items-center justify-center
              rounded-full
              ${config.iconClass}
            `}
          >
            <Icon size={28} />
          </div>
        </div>

        {/* Modal title */}
        <h2 id={titleId} className="text-center text-xl font-bold">
          {title}
        </h2>

        {/* Modal message */}
        <p
          id={messageId}
          className="
            mt-2 text-center
            text-sm leading-relaxed
            text-slate-500
          "
        >
          {message}
        </p>

        {/* Modal buttons */}
        <div className="mt-6 flex gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="
              flex-1 rounded-lg
              border border-slate-300
              px-4 py-2.5
              text-sm font-medium
              hover:bg-slate-100
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`
              flex flex-1 items-center
              justify-center gap-2
              rounded-lg px-4 py-2.5
              text-sm font-medium text-white
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${config.buttonClass}
            `}
          >
            {loading && <LoaderCircle size={16} className="animate-spin" />}

            {loading ? loadingText : confirmText}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
