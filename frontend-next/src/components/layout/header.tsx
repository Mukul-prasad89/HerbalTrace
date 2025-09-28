"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Organization {
  id: string;
  name: string;
  role: "collector" | "lab" | "processor" | "admin";
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOrgDropdownOpen, setIsOrgDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const pathname = usePathname();
  
  // Mock data - would come from API in production
  const currentOrg: Organization = {
    id: "1",
    name: "Himalayan Herbs",
    role: "collector"
  };
  
  const organizations: Organization[] = [
    { id: "1", name: "Himalayan Herbs", role: "collector" },
    { id: "2", name: "Ayurveda Labs", role: "lab" },
    { id: "3", name: "Herbal Processing Co.", role: "processor" }
  ];
  
  const notifications = [
    { id: "1", message: "New batch ready for testing", read: false },
    { id: "2", message: "Lab results available", read: true },
    { id: "3", message: "Certification approved", read: false }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-16 items-center px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Toggle navigation menu"}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-bold text-xl">HerbalTrace</span>
          </Link>
        </div>
        
        <div className="flex-1" />
        
        {/* Organization Switcher */}
        <div className="relative mr-4">
          <Button
            variant="ghost"
            className="flex items-center gap-2 text-sm font-medium"
            onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
            aria-expanded={isOrgDropdownOpen}
            aria-haspopup="true"
          >
            <span className={`h-2 w-2 rounded-full bg-${currentOrg.role}`} />
            {currentOrg.name}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
          
          {isOrgDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-md border bg-popover shadow-lg" role="menu">
              <div className="p-1">
                {organizations.map((org) => (
                  <button
                    key={org.id}
                    className={`flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm ${
                      org.id === currentOrg.id ? "bg-accent" : "hover:bg-accent"
                    }`}
                    onClick={() => {
                      // Would update current org in production
                      setIsOrgDropdownOpen(false);
                    }}
                    role="menuitem"
                  >
                    <span className={`h-2 w-2 rounded-full bg-${org.role}`} />
                    {org.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Notifications */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {notifications.some(n => !n.read) && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-critical" />
            )}
          </Button>
          
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-md border bg-popover shadow-lg" role="menu">
              <div className="p-2">
                <h3 className="mb-2 font-medium">Notifications</h3>
                {notifications.length > 0 ? (
                  <div className="space-y-1">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`rounded-md p-2 text-sm ${
                          notification.read ? "" : "bg-accent/50"
                        }`}
                      >
                        {notification.message}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No notifications</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}