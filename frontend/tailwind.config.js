/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // ─── Top-level colors (replaces Tailwind defaults) ───
    // Existing HSL-based tokens are preserved; M3 dashboard tokens added alongside.
    colors: {
      // --- Preserve existing HSL tokens ---
      transparent: "transparent",
      current: "currentColor",
      white: "#ffffff",
      black: "#000000",
      border: "hsl(var(--border))",
      input: "hsl(var(--input))",
      ring: "hsl(var(--ring))",
      background: "hsl(var(--background))",
      foreground: "hsl(var(--foreground))",
      primary: {
        DEFAULT: "hsl(var(--primary))",
        foreground: "hsl(var(--primary-foreground))",
      },
      secondary: {
        DEFAULT: "hsl(var(--secondary))",
        foreground: "hsl(var(--secondary-foreground))",
      },

      // --- M3 Dashboard Design Tokens ---
      "m3-primary":           "#adc6ff",
      "m3-on-primary":        "#002e6a",
      "m3-primary-container":  "#4d8eff",
      "m3-on-primary-container": "#00285d",
      "m3-primary-fixed":     "#d8e2ff",
      "m3-primary-fixed-dim": "#adc6ff",
      "m3-on-primary-fixed":  "#001a42",
      "m3-on-primary-fixed-variant": "#004395",
      "m3-inverse-primary":   "#005ac2",

      "m3-secondary":           "#4cd7f6",
      "m3-on-secondary":        "#003640",
      "m3-secondary-container":  "#03b5d3",
      "m3-on-secondary-container": "#00424e",
      "m3-secondary-fixed":     "#acedff",
      "m3-secondary-fixed-dim": "#4cd7f6",
      "m3-on-secondary-fixed":  "#001f26",
      "m3-on-secondary-fixed-variant": "#004e5c",

      "m3-tertiary":             "#ffb95f",
      "m3-on-tertiary":          "#472a00",
      "m3-tertiary-container":   "#ca8100",
      "m3-on-tertiary-container": "#3e2400",
      "m3-tertiary-fixed":       "#ffddb8",
      "m3-tertiary-fixed-dim":   "#ffb95f",
      "m3-on-tertiary-fixed":    "#2a1700",
      "m3-on-tertiary-fixed-variant": "#653e00",

      "m3-error":              "#ffb4ab",
      "m3-on-error":           "#690005",
      "m3-error-container":    "#93000a",
      "m3-on-error-container": "#ffdad6",

      "m3-surface":                "#101415",
      "m3-on-surface":             "#e0e3e5",
      "m3-on-surface-variant":     "#c2c6d6",
      "m3-surface-variant":        "#323537",
      "m3-surface-dim":            "#101415",
      "m3-surface-bright":         "#363a3b",
      "m3-surface-tint":           "#adc6ff",
      "m3-surface-container-lowest":  "#0b0f10",
      "m3-surface-container-low":     "#191c1e",
      "m3-surface-container":         "#1d2022",
      "m3-surface-container-high":    "#272a2c",
      "m3-surface-container-highest": "#323537",

      "m3-on-background":     "#e0e3e5",
      "m3-outline":            "#8c909f",
      "m3-outline-variant":    "#424754",
      "m3-inverse-surface":    "#e0e3e5",
      "m3-inverse-on-surface": "#2d3133",

      // Semantic accents used in dashboard
      "saffron":   "#F59E0B",
      "success":   "#10B981",
      "slate-deep": "#0F172A",
    },

    extend: {
      // ─── Font Families ───
      fontFamily: {
        geist:  ["Geist", "sans-serif"],
        inter:  ["Inter", "sans-serif"],
        // Design-token aliases
        "headline-lg":        ["Geist", "sans-serif"],
        "headline-lg-mobile": ["Geist", "sans-serif"],
        "title-md":           ["Geist", "sans-serif"],
        "label-sm":           ["Geist", "sans-serif"],
        "label-md":           ["Geist", "sans-serif"],
        "display-lg":         ["Geist", "sans-serif"],
        "body-md":            ["Inter", "sans-serif"],
        "body-lg":            ["Inter", "sans-serif"],
      },

      // ─── Font Sizes (with line-height, weight, letter-spacing) ───
      fontSize: {
        "display-lg": [
          "48px",
          { lineHeight: "56px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-lg": [
          "32px",
          { lineHeight: "40px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "24px",
          { lineHeight: "32px", fontWeight: "600" },
        ],
        "title-md": [
          "20px",
          { lineHeight: "28px", fontWeight: "500" },
        ],
        "body-lg": [
          "18px",
          { lineHeight: "28px", fontWeight: "400" },
        ],
        "body-md": [
          "16px",
          { lineHeight: "24px", fontWeight: "400" },
        ],
        "label-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "500" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", fontWeight: "600" },
        ],
      },

      // ─── Spacing Tokens ───
      spacing: {
        "margin-desktop": "80px",
        "margin-mobile":  "16px",
        gutter: "16px",
      },

      // ─── Border Radius ───
      borderRadius: {
        DEFAULT: "0.25rem",
        lg:      "0.5rem",
        xl:      "0.75rem",
        full:    "9999px",
      },

      // ─── Box Shadows ───
      boxShadow: {
        "ai-glow":      "0 0 20px rgba(6, 182, 212, 0.15)",
        "primary-glow":  "0 4px 12px rgba(59, 130, 246, 0.3)",
        "secondary-glow": "0 0 15px rgba(6, 182, 212, 0.3)",
      },

      // ─── Backdrop Blur ───
      backdropBlur: {
        glass: "12px",
      },
    },
  },
  plugins: [],
};
