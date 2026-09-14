import React, { useEffect, useRef, useState } from "react";

/**
 * Generic dropdown: click the trigger to open, click anywhere outside
 * (or press Escape) to close. Used for the notification bell, help menu,
 * and avatar/account menu in the TopBar, plus row action menus.
 */
export default function Dropdown({ trigger, children, align = "right", width = "w-72" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function handleKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          className={`absolute top-full mt-2 ${
            align === "right" ? "right-0" : "left-0"
          } ${width} bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg z-50 overflow-hidden animate-[fadeIn_0.15s_ease-out]`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}
