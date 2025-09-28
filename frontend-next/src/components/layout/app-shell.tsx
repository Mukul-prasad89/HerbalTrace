"use client";

import { KeyboardHelp } from "@/components/accessibility/keyboard-help";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Footer } from "@/components/layout/footer";
import { cn } from "@/lib/utils";
import { useKeyboardShortcuts } from "@/lib/keyboard-shortcuts";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const router = useRouter();
  
  // Register keyboard shortcuts
  useKeyboardShortcuts({
    'alt+1': () => router.push('/dashboard'),
    'alt+2': () => router.push('/collector'),
    'alt+3': () => router.push('/lab'),
    'alt+4': () => router.push('/processor'),
    'alt+5': () => router.push('/admin'),
    'alt+t': () => router.push('/trace'),
    'alt+f': () => router.push('/finalize'),
    'alt+p': () => router.push('/profile'),
    'alt+s': () => router.push('/settings'),
    'alt+b': () => setIsSidebarOpen(prev => !prev),
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Header onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
      <div className="flex flex-1">
        <Sidebar className="hidden md:block w-64 shrink-0" isOpen={isSidebarOpen} />
        <main 
          id="main-content" 
          className={cn("flex-1 overflow-auto", className, isSidebarOpen ? '' : '')}
          aria-live="polite"
        >
          <div className="container py-6 md:py-8">
            {children}
          </div>
        </main>
      </div>
      <Footer />
      <KeyboardHelp />
    </div>
  );
}