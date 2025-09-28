"use client";
type ToastOptions = {
  title?: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
};

export function toast({ title, description, variant = "default" }: ToastOptions) {
  const prefix = variant === "destructive" ? "[Error]" : variant === "success" ? "[Success]" : "[Info]";
  if (title || description) {
    console.log(`${prefix} ${title ?? ""}${description ? ": " + description : ""}`);
  }
  try {
    if (typeof window !== "undefined" && title) {
      // Lightweight visible notification
      const msg = `${title}${description ? "\n" + description : ""}`;
      // Avoid blocking; use non-blocking console and optionally alert for visibility
      // window.alert(msg); // Uncomment for visible alerts
    }
  } catch {}
}