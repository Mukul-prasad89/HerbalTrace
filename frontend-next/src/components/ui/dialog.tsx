"use client";
import * as React from "react";

export const Dialog: React.FC<{ children: React.ReactNode; open?: boolean; onOpenChange?: (v: boolean) => void }>
  = ({ children }) => <>{children}</>;

export const DialogTrigger: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props}>{children}</div>
);

export const DialogContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"rounded-md border bg-background p-4 " + (props.className || "")}>{children}</div>
);

export const DialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"mb-2 " + (props.className || "")}>{children}</div>
);

export const DialogTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, ...props }) => (
  <h3 {...props} className={"text-lg font-semibold " + (props.className || "")}>{children}</h3>
);

export const DialogDescription: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"text-sm text-muted-foreground " + (props.className || "")}>{children}</div>
);

export const DialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props} className={"mt-4 flex justify-end gap-2 " + (props.className || "")}>{children}</div>
);