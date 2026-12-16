import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";

export default function DashboardPlaceholderPage() {
  return (
    <div className="space-y-4">
      <h1
        className="text-2xl font-bold"
        style={{ color: THEME_TOKENS.colors.textPrimary }}
      >
        {APP_STRINGS.nav.dashboard}
      </h1>
      <p
        className="text-sm"
        style={{ color: THEME_TOKENS.colors.textSecondary }}
      >
        {APP_STRINGS.tagline}
      </p>
    </div>
  );
}
