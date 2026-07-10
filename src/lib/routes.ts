import type { UserRole } from "@/lib/types";

export function getDashboardPath(role: UserRole): string {
  void role;
  return "/dashboard";
}

export function canAccessForm(role: UserRole): boolean {
  return role === "sales";
}

export function getNavItems(role: UserRole) {
  const items = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
  ];

  if (role === "sales") {
    items.push({ href: "/form", label: "Log visit", icon: "📝" });
  }

  items.push({ href: "/profile", label: "Profile", icon: "👤" });
  return items;
}
