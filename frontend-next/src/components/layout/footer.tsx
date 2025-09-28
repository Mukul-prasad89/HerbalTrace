"use client";

import Link from "next/link";

export function Footer() {
  // In a real app, this would be injected during build
  const buildSha = "a1b2c3d";
  const buildDate = new Date().toISOString().split("T")[0];

  return (
    <footer className="border-t py-4 bg-background">
      <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-muted-foreground">
          <p>© 2024 HerbalTrace. All rights reserved.</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <span>Build: {buildSha}</span>
          <span className="mx-1">•</span>
          <span>{buildDate}</span>
        </div>
      </div>
    </footer>
  );
}