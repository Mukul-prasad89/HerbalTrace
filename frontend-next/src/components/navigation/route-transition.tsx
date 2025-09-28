"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Removes the fade-out class on route change to allow smooth fade-in.
export function RouteTransitionCleaner() {
  const pathname = usePathname();

  useEffect(() => {
    // On every route change, remove the fade-out class so content fades back in via CSS
    document.body.classList.remove("route-transition-fade-out");
  }, [pathname]);

  return null;
}