"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || APP_STRINGS.auth.invalidLogin);
        setIsLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
      setIsLoading(false);
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 md:p-8"
      style={{ backgroundColor: THEME_TOKENS.colors.background }}
    >
      <div
        className="w-full max-w-4xl grid md:grid-cols-[0.85fr_1.15fr] border overflow-hidden"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <section
          className="hidden md:flex flex-col justify-between p-10"
          style={{
            backgroundColor: THEME_TOKENS.colors.sidebar,
            color: THEME_TOKENS.colors.surface,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 flex items-center justify-center font-bold"
              style={{
                backgroundColor: THEME_TOKENS.colors.primary,
                borderRadius: THEME_TOKENS.radius.control,
                color: THEME_TOKENS.colors.surface,
              }}
            >
              EC
            </div>
            <p className="font-bold">{APP_STRINGS.appName}</p>
          </div>
          <div>
            <p
              className="text-xs font-bold uppercase mb-3"
              style={{ color: THEME_TOKENS.colors.accent, letterSpacing: "0.08em" }}
            >
              {APP_STRINGS.auth.operationsPortal}
            </p>
            <h1 className="text-3xl font-bold leading-tight">{APP_STRINGS.tagline}</h1>
          </div>
          <p className="text-sm" style={{ opacity: 0.72 }}>
            {APP_STRINGS.auth.loginContext}
          </p>
        </section>

        <section className="p-6 md:p-10">
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.auth.signInTitle}
          </h1>
          <p className="mt-1 mb-7 text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            {APP_STRINGS.auth.signInSubtitle}
          </p>

          {error && (
            <div
              className="mb-5 border-l-4 px-3 py-2.5 text-sm"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
                borderTopColor: THEME_TOKENS.colors.border,
                borderRightColor: THEME_TOKENS.colors.border,
                borderBottomColor: THEME_TOKENS.colors.border,
                borderLeftColor: THEME_TOKENS.colors.status.unpaid,
                borderRadius: THEME_TOKENS.radius.control,
                color: THEME_TOKENS.colors.status.unpaid,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: THEME_TOKENS.colors.textPrimary }}
              >
                {APP_STRINGS.auth.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={APP_STRINGS.auth.emailPlaceholder}
                className="w-full border px-3 py-2.5 text-sm"
                style={{
                  borderColor: THEME_TOKENS.colors.borderStrong,
                  borderRadius: THEME_TOKENS.radius.control,
                  backgroundColor: THEME_TOKENS.colors.surface,
                }}
              />
            </div>

            <div>
              <label
                className="block text-sm font-semibold mb-2"
                style={{ color: THEME_TOKENS.colors.textPrimary }}
              >
                {APP_STRINGS.auth.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={APP_STRINGS.auth.passwordPlaceholder}
                className="w-full border px-3 py-2.5 text-sm"
                style={{
                  borderColor: THEME_TOKENS.colors.borderStrong,
                  borderRadius: THEME_TOKENS.radius.control,
                  backgroundColor: THEME_TOKENS.colors.surface,
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-sm font-bold"
              style={{
                backgroundColor: THEME_TOKENS.colors.primary,
                color: THEME_TOKENS.colors.surface,
                borderRadius: THEME_TOKENS.radius.control,
              }}
            >
              {isLoading ? APP_STRINGS.auth.signingIn : APP_STRINGS.auth.submitButton}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
