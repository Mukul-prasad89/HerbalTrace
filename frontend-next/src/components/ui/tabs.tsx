"use client";
import * as React from "react";

export const Tabs: React.FC<React.HTMLAttributes<HTMLDivElement> & { defaultValue?: string; value?: string }>
  = ({ children, ...props }) => <div {...props}>{children}</div>;

export const TabsList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"flex gap-2 " + (props.className || "")}>{children}</div>
);

export const TabsTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { value?: string }>
  = ({ children, ...props }) => (
    <button
      type="button"
      {...props}
      className={"inline-flex items-center rounded-md border px-3 py-1 text-sm " + (props.className || "")}
    >
      {children}
    </button>
  );

export const TabsContent: React.FC<React.HTMLAttributes<HTMLDivElement> & { value?: string }> = ({ children, ...props }) => (
  <div {...props}>{children}</div>
);