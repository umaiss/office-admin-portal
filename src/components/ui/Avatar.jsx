import React from "react";

/**
 * Renders a circular avatar. Pass `src` for a photo, or `initials` for a
 * colored fallback circle (used throughout the design for staff without photos).
 */
export default function Avatar({ src, alt, initials, size = "w-8 h-8", grayscale = false }) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${size} rounded-full object-cover ${grayscale ? "grayscale" : ""}`}
      />
    );
  }
  return (
    <div
      className={`${size} rounded-full bg-surface-container-high flex items-center justify-center text-secondary font-semibold text-[11px] tracking-wide shrink-0`}
    >
      {initials}
    </div>
  );
}
