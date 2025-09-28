"use client";

import { useState, useEffect } from "react";

export function SkipLink() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Show skip link when Tab is pressed
      if (e.key === "Tab") {
        setIsVisible(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <a
      href="#main-content"
      className={`fixed top-2 left-2 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-md transition-opacity ${
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onBlur={() => setIsVisible(false)}
    >
      Skip to main content
    </a>
  );
}