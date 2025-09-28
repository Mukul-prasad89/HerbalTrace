"use client";
import * as React from "react";

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch: React.FC<SwitchProps> = ({ className, onCheckedChange, checked, defaultChecked, readOnly, ...props }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCheckedChange?.(e.target.checked);
    if (props.onClick) {
      // no-op: ensure component remains interactive if parent relies on click
    }
  };

  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        className={className || "h-4 w-4"}
        onChange={handleChange}
        checked={checked}
        defaultChecked={defaultChecked}
        readOnly={readOnly}
        {...props}
      />
    </label>
  );
};