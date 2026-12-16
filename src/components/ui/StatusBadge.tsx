import { THEME_TOKENS } from "@/constants/theme";

type BadgeTone = "paid" | "partPaid" | "unpaid" | "overdue" | "neutral";

interface StatusBadgeProps {
  label: string;
  tone: BadgeTone;
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const color =
    tone === "neutral"
      ? THEME_TOKENS.colors.textSecondary
      : THEME_TOKENS.colors.status[tone];

  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold border"
      style={{
        borderRadius: THEME_TOKENS.radius.badge,
        borderColor: color,
        color,
        backgroundColor: THEME_TOKENS.colors.surface,
      }}
    >
      {label}
    </span>
  );
}
