export const THEME_TOKENS = {
  brand: {
    name: "EcoCollect Admin",
    logoPath: "/logo.svg",
  },
  fonts: {
    sans: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  },
  radius: {
    card: "0.75rem",
    control: "0.5rem",
    badge: "9999px",
  },
  colors: {
    primary: "#234236",
    primaryHover: "#1A3229",
    secondary: "#1C1E1B",
    accent: "#B47B2B",
    background: "#F4F3EF",
    surface: "#FFFFFF",
    border: "#D8D5CC",
    textPrimary: "#1C1E1B",
    textSecondary: "#575B53",
    status: {
      paid: "#2E5E4E",
      partPaid: "#8A5A12",
      unpaid: "#9E3535",
      overdue: "#7A2323",
    },
  },
} as const;
