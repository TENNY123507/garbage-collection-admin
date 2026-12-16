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
    primary: "#15803D",
    primaryHover: "#166534",
    secondary: "#0F172A",
    accent: "#F59E0B",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    border: "#E2E8F0",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    status: {
      paid: "#16A34A",
      partPaid: "#D97706",
      unpaid: "#DC2626",
      overdue: "#991B1B",
    },
  },
} as const;
