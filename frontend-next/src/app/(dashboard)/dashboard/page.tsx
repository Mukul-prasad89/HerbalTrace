"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSetting } from "@/lib/db";

export default function DashboardPage() {
  const router = useRouter();
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    const routeToRole = async () => {
      let role: string | null = null;
      try {
        role = await getSetting("userRole");
      } catch (e) {
        console.warn("Failed to read userRole setting:", e);
      }
      router.push(`/${role || "collector"}`);
      setRedirected(true);
    };
    routeToRole();
  }, [router]);

  return (
    <div className="flex h-[50vh] w-full items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Redirecting to your dashboard...</h2>
        <p className="text-muted-foreground">Please wait</p>
      </div>
    </div>
  );
}