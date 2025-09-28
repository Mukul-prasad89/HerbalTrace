"use client";
import * as React from "react";

export const Alert: React.FC<React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "destructive" | "success" }>
  = ({ children, variant = "default", ...props }) => {
    const base = "rounded-md border p-4 text-sm";
    const color = variant === "destructive" ? "border-red-300 text-red-800 bg-red-50"
      : variant === "success" ? "border-green-300 text-green-800 bg-green-50"
      : "border-gray-300 text-gray-800 bg-gray-50";
    return (
      <div {...props} className={`${base} ${color} ${props.className || ""}`.trim()}>{children}</div>
    );
  };

export const AlertTitle: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"font-medium " + (props.className || "")}>{children}</div>
);

export const AlertDescription: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"mt-1 text-xs text-muted-foreground " + (props.className || "")}>{children}</div>
);