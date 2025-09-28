"use client";
import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={
        className ||
        "flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none"
      }
      {...props}
    />
  );
});