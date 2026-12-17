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
      className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-bold"
      style={{
        borderRadius: THEME_TOKENS.radius.badge,
        color,
        backgroundColor:
          tone === "neutral"
            ? THEME_TOKENS.colors.surfaceMuted
            : tone === "paid"
            ? THEME_TOKENS.colors.primarySoft
            : tone === "partPaid"
            ? THEME_TOKENS.colors.accentSoft
            : THEME_TOKENS.colors.surface,
      }}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5"
        style={{ backgroundColor: color, borderRadius: THEME_TOKENS.radius.badge }}
      />
      {label}
    </span>
  );
}
