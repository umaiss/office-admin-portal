/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ====================================================================
        // OfficeOS v2 design system — restrained fintech/SaaS palette.
        // Existing M3-style token NAMES are kept (so every one of the ~50
        // files already using bg-primary-container, border-outline-variant,
        // text-secondary etc. picks this up automatically) but the VALUES
        // below are the exact tokens from the redesign brief: a near-black
        // ink, neutral grays for borders/secondary text, and red reserved
        // for the brand accent + destructive actions only.
        // ====================================================================
        "on-tertiary": "#ffffff",
        "on-tertiary-fixed-variant": "#38485d",
        "on-primary": "#ffffff",
        "on-secondary": "#ffffff",
        "primary-fixed": "#fce8ec", // accent-red-tint — soft badge/row background
        "on-background": "#171717",
        "on-surface-variant": "#4b5563",
        "secondary-fixed-dim": "#c8c6c5",
        tertiary: "#49596e",
        "on-primary-fixed-variant": "#8f1730",
        "on-error-container": "#93000a",
        "on-primary-fixed": "#8f1730",
        "outline-variant": "#e5e7eb", // border-subtle — hairline dividers, neutral gray (was pink)
        "surface-container-lowest": "#ffffff", // bg-card
        "tertiary-container": "#617188",
        "surface-bright": "#fafafa",
        error: "#c81e3a",
        secondary: "#6b7280", // text-secondary
        "primary-container": "#c81e3a", // accent-red — solid button fill
        "surface-dim": "#d8dadc",
        "primary-fixed-dim": "#fce8ec",
        "on-error": "#ffffff",
        "on-tertiary-container": "#f1f5ff",
        "on-secondary-container": "#4b5563",
        "error-container": "#fce8ec",
        "surface-variant": "#f3f4f6",
        "secondary-container": "#f3f4f6", // neutral-badge background
        "tertiary-fixed": "#d3e4fe",
        "on-tertiary-fixed": "#0b1c30",
        "on-surface": "#171717", // text-primary
        "on-primary-container": "#ffffff",
        "surface-tint": "#c81e3a",
        // `primary` is the single exact accent-red used everywhere it appears
        // bare (text-primary links, icons, active-tab underline, etc.) so it
        // always matches the brief's one true red. The darker hover shade
        // used only for solid `bg-primary-container` buttons lives in its own
        // `primary-hover` token instead of overloading `primary` itself.
        primary: "#c81e3a",
        "primary-hover": "#a8172f", // darker red — hover state for solid accent buttons only
        // Semantic status colors — success/warning/neutral badges + the one
        // muted icon tone per KPI. No blue/info color in this system: the
        // brief's palette is red / green / amber / neutral only.
        success: "#16a34a",
        "success-container": "#dcfce7",
        "on-success-container": "#15803d",
        warning: "#d97706",
        "warning-container": "#fef3c7",
        "on-warning-container": "#92400e",
        // Kept as an alias of the neutral-badge tone (no separate "info"
        // blue in this palette) so existing tone="neutral" usages resolve
        // to gray rather than blue.
        info: "#4b5563",
        "info-container": "#f3f4f6",
        "on-info-container": "#4b5563",
        muted: "#9ca3af", // text-muted — table headers, timestamps, placeholders
        "sidebar-active": "#171717", // solid dark active nav pill
        "on-secondary-fixed-variant": "#4b5563",
        "secondary-fixed": "#f3f4f6",
        "surface-container": "#f4f4f5",
        surface: "#fafafa", // bg-page
        outline: "#d1d5db",
        "surface-container-highest": "#e5e7eb",
        "on-secondary-fixed": "#171717",
        "inverse-primary": "#fce8ec",
        "inverse-on-surface": "#f4f4f5",
        "surface-container-low": "#f4f4f5", // nav/row hover background
        background: "#fafafa", // bg-page
        "tertiary-fixed-dim": "#b7c8e1",
        "surface-container-high": "#f3f4f6",
        "inverse-surface": "#171717",
      },
      borderRadius: {
        // 12px standard everywhere (cards, buttons, inputs) per the design
        // brief — lg and xl both resolve to it so existing rounded-lg
        // (buttons/inputs) and rounded-xl (cards) markup align automatically.
        DEFAULT: "0.5rem",
        sm: "0.375rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.25rem",
        full: "9999px",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        sm: "0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)",
        DEFAULT:
          "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 4px 8px -2px rgba(0, 0, 0, 0.05)",
        md: "0 2px 4px -1px rgba(0, 0, 0, 0.04), 0 8px 16px -4px rgba(0, 0, 0, 0.07)",
        lg: "0 4px 8px -2px rgba(0, 0, 0, 0.05), 0 16px 28px -6px rgba(0, 0, 0, 0.09)",
        xl: "0 8px 16px -4px rgba(0, 0, 0, 0.06), 0 24px 44px -8px rgba(0, 0, 0, 0.11)",
        "2xl": "0 24px 64px -12px rgba(0, 0, 0, 0.2)",
        inner: "inset 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        none: "none",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.2, 0, 0, 1)",
        standard: "cubic-bezier(0.2, 0, 0, 1)",
        emphasized: "cubic-bezier(0.05, 0.7, 0.1, 1)",
      },
      transitionDuration: {
        DEFAULT: "180ms",
      },
      spacing: {
        "margin-page": "32px",
        "header-height": "64px",
        "stack-lg": "24px",
        "stack-sm": "8px",
        "sidebar-width": "260px",
        "sidebar-collapsed": "72px",
        gutter: "24px",
        "stack-md": "16px",
        "container-max": "1440px",
      },
      minHeight: {
        "header-height": "64px",
      },
      maxWidth: {
        "container-max": "1440px",
      },
      fontFamily: {
        "body-lg": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "headline-lg": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "headline-md": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "headline-sm": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "label-md": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "body-md": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "display-lg": ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        "mono-sm": ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "display-lg": [
          "24px",
          { lineHeight: "30px", letterSpacing: "-0.014em", fontWeight: "600" },
        ],
        "headline-lg": [
          "24px",
          { lineHeight: "31px", letterSpacing: "-0.018em", fontWeight: "600" },
        ],
        "headline-md": [
          "18px",
          { lineHeight: "26px", letterSpacing: "-0.014em", fontWeight: "600" },
        ],
        "headline-sm": [
          "15px",
          { lineHeight: "22px", letterSpacing: "-0.008em", fontWeight: "600" },
        ],
        "body-lg": ["15px", { lineHeight: "23px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.01em", fontWeight: "500" },
        ],
        "mono-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "-0.01em", fontWeight: "400" },
        ],
      },
    },
  },
  plugins: [],
};
