export type UserRole = "collector" | "lab" | "processor" | "admin" | "all";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  roles: Array<UserRole>;
}

// Centralized navigation items to keep ordering consistent across sidebar and auto-advance.
export const navItems: NavItem[] = [
  {
    title: "About",
    href: "/about",
    icon: undefined as any, // icons are applied in the Sidebar for now
    roles: ["all"],
  },
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: undefined as any,
    roles: ["all"],
  },
  {
    title: "Collection",
    href: "/collector",
    icon: undefined as any,
    roles: ["collector", "admin"],
  },
  {
    title: "Lab Testing",
    href: "/lab",
    icon: undefined as any,
    roles: ["lab", "admin"],
  },
  {
    title: "Processing",
    href: "/processor",
    icon: undefined as any,
    roles: ["processor", "admin"],
  },
  {
    title: "Finalize",
    href: "/finalize",
    icon: undefined as any,
    roles: ["admin"],
  },
  {
    title: "Trace",
    href: "/trace",
    icon: undefined as any,
    roles: ["all"],
  },
  {
    title: "Profile",
    href: "/profile",
    icon: undefined as any,
    roles: ["all"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: undefined as any,
    roles: ["all"],
  },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  return navItems.filter((item) => item.roles.includes("all") || item.roles.includes(role));
}

export function getNavSequenceForRole(role: UserRole): string[] {
  return getNavItemsForRole(role).map((i) => i.href);
}