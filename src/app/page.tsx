import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";

export default function HomePage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center p-8"
      style={{ backgroundColor: THEME_TOKENS.colors.background }}
    >
      <div
        className="max-w-lg w-full rounded-xl p-8 shadow-sm border"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
        }}
      >
        <h1
          className="text-2xl font-bold mb-2"
          style={{ color: THEME_TOKENS.colors.primary }}
        >
          {APP_STRINGS.appName}
        </h1>
        <p
          className="text-sm"
          style={{ color: THEME_TOKENS.colors.textSecondary }}
        >
          {APP_STRINGS.tagline}
        </p>
      </div>
    </main>
  );
}
