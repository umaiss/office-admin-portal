import React, { useEffect } from "react";

export default function Modal({ open, onClose, title, subtitle, children, footer, width = "max-w-md" }) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-on-surface/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${width} bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant animate-[fadeIn_0.15s_ease-out] max-h-[90vh] flex flex-col`}
      >
        <div className="p-6 border-b border-outline-variant flex justify-between items-start shrink-0">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              {title}
            </h2>
            {subtitle && (
              <p className="font-label-md text-label-md text-secondary mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-150 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">
              close
            </span>
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
        {footer && (
          <div className="p-6 border-t border-outline-variant bg-surface-bright flex gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
