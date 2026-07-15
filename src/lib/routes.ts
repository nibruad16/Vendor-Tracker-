import type { UserRole } from "@/lib/types";

export function getDashboardPath(role: UserRole): string {
  if (role === "call_center") return "/call-center";
  return "/dashboard";
}

export function canAccessForm(role: UserRole): boolean {
  return role === "sales";
}

export function canAccessCallCenter(role: UserRole): boolean {
  return role === "call_center";
}

export function canAccessManagerPages(role: UserRole): boolean {
  return role === "manager";
}

export function getNavItems(role: UserRole) {
  if (role === "call_center") {
    return [{ href: "/call-center", label: "Queue", icon: "📞" }];
  }

  const items = [{ href: "/dashboard", label: "Home", icon: "📊" }];

  if (role === "sales") {
    items.push({ href: "/form", label: "Log visit", icon: "📝" });
  }

  if (role === "manager") {
    items.push(
      { href: "/manager/team", label: "Team", icon: "👥" },
      { href: "/manager/insights", label: "Insights", icon: "📍" },
    );
  }

  items.push({ href: "/profile", label: "Profile", icon: "👤" });
  return items;
}
