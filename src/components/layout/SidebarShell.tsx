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
    <div className="min-h-screen flex" style={{ backgroundColor: THEME_TOKENS.colors.background }}>
      <aside
        className="w-64 flex flex-col justify-between p-5 text-white shrink-0"
        style={{ backgroundColor: THEME_TOKENS.colors.secondary }}
      >
        <div>
          <div className="mb-8 flex items-center gap-3">
            <div
              className="h-9 w-9 rounded-lg flex items-center justify-center font-bold text-white"
              style={{ backgroundColor: THEME_TOKENS.colors.primary }}
            >
              EC
            </div>
            <div>
              <p className="font-bold text-base leading-tight">{APP_STRINGS.appName}</p>
              <p className="text-xs opacity-75">{user.role}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium transition"
                  style={{
                    backgroundColor: active ? THEME_TOKENS.colors.primary : "transparent",
                    color: THEME_TOKENS.colors.surface,
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-700 space-y-3">
          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs opacity-75 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg py-2 text-xs font-semibold border border-slate-600 hover:bg-slate-800 transition"
          >
            {APP_STRINGS.auth.signOutButton}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
