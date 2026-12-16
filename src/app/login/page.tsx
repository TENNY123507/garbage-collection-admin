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
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: THEME_TOKENS.colors.background }}
    >
      <div
        className="w-full max-w-md rounded-xl p-8 border shadow-sm"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
        }}
      >
        <h1
          className="text-2xl font-bold mb-1"
          style={{ color: THEME_TOKENS.colors.primary }}
        >
          {APP_STRINGS.appName}
        </h1>
        <p
          className="text-sm mb-6"
          style={{ color: THEME_TOKENS.colors.textSecondary }}
        >
          {APP_STRINGS.auth.signInSubtitle}
        </p>

        {error && (
          <div
            className="mb-4 rounded-lg p-3 text-sm border"
            style={{
              backgroundColor: THEME_TOKENS.colors.background,
              borderColor: THEME_TOKENS.colors.status.unpaid,
              color: THEME_TOKENS.colors.status.unpaid,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium mb-1"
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
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-1"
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
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg py-2.5 text-sm font-semibold text-white transition"
            style={{ backgroundColor: THEME_TOKENS.colors.primary }}
          >
            {isLoading ? APP_STRINGS.auth.signingIn : APP_STRINGS.auth.submitButton}
          </button>
        </form>
      </div>
    </main>
  );
}
