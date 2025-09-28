"use client";
import * as React from "react";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label: React.FC<LabelProps> = ({ className, ...props }) => (
  <label
    className={className || "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"}
    {...props}
  />
);