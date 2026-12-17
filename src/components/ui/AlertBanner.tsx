import { THEME_TOKENS } from "@/constants/theme";

interface AlertBannerProps {
  type: "error" | "success" | "warning";
  message: string;
}

export function AlertBanner({ type, message }: AlertBannerProps) {
  const borderColor =
    type === "error"
      ? THEME_TOKENS.colors.status.unpaid
      : type === "warning"
      ? THEME_TOKENS.colors.accent
      : THEME_TOKENS.colors.status.paid;

  return (
    <div
      role="alert"
      className="border-l-4 px-4 py-3 text-sm font-medium"
      style={{
        backgroundColor:
          type === "success"
            ? THEME_TOKENS.colors.primarySoft
            : type === "warning"
            ? THEME_TOKENS.colors.accentSoft
            : THEME_TOKENS.colors.surface,
        borderRadius: THEME_TOKENS.radius.control,
        borderTopColor: THEME_TOKENS.colors.border,
        borderRightColor: THEME_TOKENS.colors.border,
        borderBottomColor: THEME_TOKENS.colors.border,
        borderLeftColor: borderColor,
        color: borderColor,
      }}
    >
      {message}
    </div>
  );
}
