"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Moon, Sun, Globe, Laptop, Languages, Eye, EyeOff, Smartphone } from "lucide-react";
import { getSetting, setSetting } from "@/lib/db";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    theme: "system",
    language: "en",
    notifications: {
      email: true,
      push: true,
      updates: true,
      security: true
    },
    privacy: {
      shareData: false,
      analytics: true
    }
  });

  useEffect(() => {
    (async () => {
      const savedTheme = (await getSetting("theme")) ?? (typeof window !== 'undefined' ? localStorage.getItem("traceherbs-theme") : null) ?? "system";
      setSettings(prev => ({ ...prev, theme: savedTheme }));
      // Apply immediately on load to ensure UI reflects saved preference
      applyTheme(savedTheme);
    })();
  }, []);

  const applyTheme = (theme: string) => {
    const root = document.documentElement;
    const setDark = (isDark: boolean) => {
      if (isDark) {
        root.classList.add("dark");
        root.style.colorScheme = "dark";
      } else {
        root.classList.remove("dark");
        root.style.colorScheme = "light";
      }
    };
    if (theme === "dark") {
      setDark(true);
    } else if (theme === "light") {
      setDark(false);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDark(prefersDark);
    }
  };

  const handleThemeChange = (theme: string) => {
    setSettings(prev => ({ ...prev, theme }));
    setSetting("theme", theme);
    try { localStorage.setItem("traceherbs-theme", theme); } catch {}
    applyTheme(theme);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSettings(prev => ({ ...prev, language: e.target.value }));
  };

  const toggleNotification = (key: keyof typeof settings.notifications) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key]
      }
    }));
  };

  const togglePrivacy = (key: keyof typeof settings.privacy) => {
    setSettings(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: !prev.privacy[key]
      }
    }));
  };

  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application preferences and configurations
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how the application looks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant={settings.theme === "light" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => handleThemeChange("light")}
                  className="flex items-center gap-2"
                >
                  <Sun className="h-4 w-4" />
                  Light
                </Button>
                <Button 
                  variant={settings.theme === "dark" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => handleThemeChange("dark")}
                  className="flex items-center gap-2"
                >
                  <Moon className="h-4 w-4" />
                  Dark
                </Button>
                <Button 
                  variant={settings.theme === "system" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => handleThemeChange("system")}
                  className="flex items-center gap-2"
                >
                  <Laptop className="h-4 w-4" />
                  System
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="language" className="text-sm font-medium">Language</label>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <select
                  id="language"
                  value={settings.language}
                  onChange={handleLanguageChange}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="sa">Sanskrit</option>
                  <option value="bn">Bengali</option>
                  <option value="ta">Tamil</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Text Size</label>
              <div className="flex items-center gap-4">
                <button className="rounded-md border border-input p-2">
                  <Eye className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  min="80"
                  max="120"
                  defaultValue="100"
                  className="w-full"
                />
                <button className="rounded-md border border-input p-2">
                  <EyeOff className="h-4 w-4" />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Configure how you receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Email Notifications</span>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.notifications.email}
                  onChange={() => toggleNotification("email")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Push Notifications</span>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.notifications.push}
                  onChange={() => toggleNotification("push")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Product Updates</p>
                <p className="text-xs text-muted-foreground">Receive updates about new features</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.notifications.updates}
                  onChange={() => toggleNotification("updates")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Security Alerts</p>
                <p className="text-xs text-muted-foreground">Important security notifications</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.notifications.security}
                  onChange={() => toggleNotification("security")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader>
            <CardTitle>Privacy</CardTitle>
            <CardDescription>Manage your data and privacy settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Share Usage Data</p>
                <p className="text-xs text-muted-foreground">Help improve the platform by sharing anonymous usage data</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.privacy.shareData}
                  onChange={() => togglePrivacy("shareData")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Analytics Cookies</p>
                <p className="text-xs text-muted-foreground">Allow analytics cookies to improve site performance</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.privacy.analytics}
                  onChange={() => togglePrivacy("analytics")}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-full"></div>
              </label>
            </div>

            <div className="mt-4 rounded-md bg-muted p-4">
              <p className="text-sm">
                Your data is stored securely on the blockchain. You can request a full export of your data or delete your account at any time.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline">Export My Data</Button>
            <Button variant="destructive">Delete Account</Button>
          </CardFooter>
        </Card>

        {/* Blockchain Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Blockchain Settings</CardTitle>
            <CardDescription>Configure your blockchain connection preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Network</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="mainnet">Mainnet</option>
                <option value="testnet">Testnet</option>
                <option value="local">Local Development</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Gas Price Strategy</label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="fast">Fast</option>
                <option value="medium">Medium</option>
                <option value="slow">Slow</option>
              </select>
            </div>

            <div className="rounded-md bg-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Blockchain Status</span>
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  Connected
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Last synced: 2 minutes ago
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline">Sync Now</Button>
          </CardFooter>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button>Save All Settings</Button>
      </div>
    </div>
  );
}