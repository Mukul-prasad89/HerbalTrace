"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getNavSequenceForRole } from "@/components/navigation/nav-items";

// Automatically navigate to the next dashboard page when the user
// scrolls to the bottom while scrolling downward.
export function AutoRouteAdvance() {
  const router = useRouter();
  const pathname = usePathname();
  const lastScrollTopRef = useRef(0);
  const triggeredRef = useRef(false);

  // Build the ordered sequence from the centralized sidebar config.
  // In a real app, role comes from auth; keep consistent with Sidebar.
  const userRole: "collector" | "lab" | "processor" | "admin" | "all" = "collector";
  const sequence = getNavSequenceForRole(userRole);

  useEffect(() => {
    // Only activate on known dashboard routes
    if (!sequence.includes(pathname)) return;
    triggeredRef.current = false;

    const advance = () => {
      const currentIndex = sequence.indexOf(pathname);
      const nextIndex = currentIndex + 1;
      if (nextIndex < sequence.length) {
        triggeredRef.current = true;
        const nextHref = sequence[nextIndex];
        // Prefetch next route for smoother transition
        try { router.prefetch(nextHref); } catch {}
        // Add a fade-out class before navigating
        document.body.classList.add("route-transition-fade-out");
        setTimeout(() => router.push(nextHref), 200);
      }
    };

    const onScroll = () => {
      const st = window.scrollY || document.documentElement.scrollTop;
      const scrollingDown = st > lastScrollTopRef.current;
      lastScrollTopRef.current = st <= 0 ? 0 : st; // clamp

      if (!scrollingDown || triggeredRef.current) return;

      const threshold = 80; // px from bottom
      const scrollHeight = document.documentElement.scrollHeight;
      const nearBottom = window.innerHeight + window.scrollY >= scrollHeight - threshold;
      if (nearBottom) advance();
    };

    const sentinel = document.getElementById("auto-advance-sentinel");
    let observer: IntersectionObserver | null = null;
    if (sentinel) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              // Ensure we only trigger while scrolling downward
              const st = window.scrollY || document.documentElement.scrollTop;
              const scrollingDown = st >= lastScrollTopRef.current;
              lastScrollTopRef.current = st;
              if (!triggeredRef.current && scrollingDown) advance();
            }
          }
        },
        { root: null, threshold: 1.0 }
      );
      observer.observe(sentinel);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (observer) observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}