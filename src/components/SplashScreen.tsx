"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";

export function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/login");
    }, 4000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: THEME_TOKENS.colors.background }}
    >
      <div
        className="w-full max-w-lg border overflow-hidden grid grid-cols-1 sm:grid-cols-12"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.control,
        }}
      >
        <div
          className="sm:col-span-4 p-6 flex flex-col justify-between text-white"
          style={{ backgroundColor: THEME_TOKENS.colors.secondary }}
        >
          <div
            className="h-10 w-10 flex items-center justify-center text-sm font-bold"
            style={{
              backgroundColor: THEME_TOKENS.colors.primary,
              borderRadius: THEME_TOKENS.radius.control,
            }}
          >
            EC
          </div>
          <p className="text-xs uppercase tracking-wider opacity-75 mt-8">
            Operations Portal
          </p>
        </div>

        <div className="sm:col-span-8 p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-1.5">
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{ color: THEME_TOKENS.colors.textPrimary }}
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

          <div className="space-y-2">
            <div
              className="w-full h-1 overflow-hidden"
              style={{ backgroundColor: THEME_TOKENS.colors.border }}
            >
              <div
                className="h-full w-2/3 animate-pulse"
                style={{ backgroundColor: THEME_TOKENS.colors.primary }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: THEME_TOKENS.colors.textSecondary }}>
                {APP_STRINGS.common.loading}
              </span>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="font-semibold underline"
                style={{ color: THEME_TOKENS.colors.primary }}
              >
                {APP_STRINGS.auth.signInTitle} &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
