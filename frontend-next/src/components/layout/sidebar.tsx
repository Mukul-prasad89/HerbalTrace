"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  BarChart3, 
  FileText, 
  Home, 
  Leaf, 
  Settings, 
  TestTube, 
  Factory, 
  ShieldCheck, 
  QrCode, 
  User,
  Info,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { setSetting } from "@/lib/db";
import { getNavItemsForRole } from "@/components/navigation/nav-items";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  // In a real app, this would come from auth context
  const userRole = "collector"; 
  // Get nav items based on user role (order managed centrally)
  const filteredNavItems = getNavItemsForRole(userRole as any).map((item) => {
    // Attach icons here to avoid coupling in shared config
    const iconForHref: Record<string, React.ReactNode> = {
      "/about": <Info className="h-5 w-5" />,
      "/dashboard": <Home className="h-5 w-5" />,
      "/collector": <Leaf className="h-5 w-5" />,
      "/lab": <TestTube className="h-5 w-5" />,
      "/processor": <Factory className="h-5 w-5" />,
      "/finalize": <ShieldCheck className="h-5 w-5" />,
      "/trace": <QrCode className="h-5 w-5" />,
      "/reports": <BarChart3 className="h-5 w-5" />,
      "/profile": <User className="h-5 w-5" />,
      "/settings": <Settings className="h-5 w-5" />,
    };
    return { ...item, icon: iconForHref[item.href] } as typeof item & { icon: React.ReactNode };
  });

  return (
    <div className={cn("pb-12 border-r h-screen flex flex-col", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="space-y-1">
            {filteredNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-accent",
                  pathname === item.href ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
              >
                {item.icon}
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-auto px-3 py-2">
        <button
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-accent text-muted-foreground"
          onClick={async () => {
            try {
              await setSetting("userRole", null);
              await setSetting("profile", null);
              await setSetting("profileAvatar", null);
            } catch (e) {
              console.warn("Failed to clear session settings:", e);
            }
            router.push("/login");
          }}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}