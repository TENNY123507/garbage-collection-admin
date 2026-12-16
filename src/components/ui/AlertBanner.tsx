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
      className="rounded-lg border px-4 py-3 text-sm font-medium"
      style={{
        backgroundColor: THEME_TOKENS.colors.surface,
        borderColor,
        color: borderColor,
      }}
    >
      {message}
    </div>
  );
}
