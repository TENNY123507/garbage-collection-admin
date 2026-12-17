"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { ROLE_ROUTES, UserRole } from "@/constants/roles";

interface SidebarShellProps {
  user: { name: string; email: string; role: UserRole };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: APP_STRINGS.nav.dashboard },
  { href: "/areas", label: APP_STRINGS.nav.areas },
  { href: "/customers", label: APP_STRINGS.nav.customers },
  { href: "/bills", label: APP_STRINGS.nav.bills },
  { href: "/payments", label: APP_STRINGS.nav.payments },
  { href: "/finance", label: "Finance View" },
  { href: "/messages", label: APP_STRINGS.nav.messages },
  { href: "/rates", label: APP_STRINGS.nav.rates },
  { href: "/audit", label: APP_STRINGS.nav.audit },
];

export function SidebarShell({ user, children }: SidebarShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const allowedRoutes = ROLE_ROUTES[user.role] || [];
  const visibleNav = NAV_ITEMS.filter((item) => allowedRoutes.includes(item.href));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{ backgroundColor: THEME_TOKENS.colors.background }}
    >
      <aside
        className="w-full md:w-64 flex md:flex-col md:justify-between px-4 py-3 md:p-5 shrink-0"
        style={{
          backgroundColor: THEME_TOKENS.colors.sidebar,
          color: THEME_TOKENS.colors.surface,
          borderRight: `1px solid ${THEME_TOKENS.colors.secondary}`,
        }}
      >
        <div className="flex md:block items-center min-w-0 flex-1">
          <div className="mr-4 md:mr-0 md:mb-8 flex items-center gap-3 shrink-0">
            <div
              className="h-9 w-9 flex items-center justify-center font-bold"
              style={{
                backgroundColor: THEME_TOKENS.colors.primary,
                borderRadius: THEME_TOKENS.radius.control,
                color: THEME_TOKENS.colors.surface,
              }}
            >
              EC
            </div>
            <div>
              <p className="font-bold text-base leading-tight">{APP_STRINGS.appName}</p>
              <p className="hidden md:block text-xs mt-1" style={{ opacity: 0.72 }}>
                {user.role}
              </p>
            </div>
          </div>

          <nav className="flex md:block gap-1 overflow-x-auto">
            {visibleNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block shrink-0 md:w-full px-3 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: active ? THEME_TOKENS.colors.primary : "transparent",
                    color: THEME_TOKENS.colors.surface,
                    borderRadius: THEME_TOKENS.radius.control,
                    borderLeft: active ? `3px solid ${THEME_TOKENS.colors.accent}` : "3px solid transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div
          className="hidden md:block pt-4 space-y-3"
          style={{ borderTop: `1px solid ${THEME_TOKENS.colors.borderStrong}` }}
        >
          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs truncate" style={{ opacity: 0.72 }}>{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 text-xs font-bold"
            style={{
              color: THEME_TOKENS.colors.surface,
              backgroundColor: "transparent",
              border: `1px solid ${THEME_TOKENS.colors.borderStrong}`,
              borderRadius: THEME_TOKENS.radius.control,
            }}
          >
            {APP_STRINGS.auth.signOutButton}
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 px-4 py-6 md:px-8 md:py-8 overflow-y-auto">{children}</main>
    </div>
  );
}
