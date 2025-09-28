"use client";
import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={
        className ||
        "flex w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none"
      }
      {...props}
    />
  );
});