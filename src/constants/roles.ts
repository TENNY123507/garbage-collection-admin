export type UserRole = "ADMIN" | "FINANCE" | "OPERATIONS";

export const ROLE_ROUTES: Record<UserRole, string[]> = {
  ADMIN: [
    "/dashboard",
    "/areas",
    "/customers",
    "/bills",
    "/payments",
    "/messages",
    "/rates",
    "/audit",
  ],
  FINANCE: [
    "/dashboard",
    "/customers",
    "/bills",
    "/payments",
    "/messages",
  ],
  OPERATIONS: [
    "/dashboard",
    "/areas",
    "/customers",
    "/messages",
  ],
};

export function canAccessPath(role: UserRole, pathname: string): boolean {
  const allowed = ROLE_ROUTES[role] || [];
  return allowed.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}
