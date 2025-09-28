"use client";
import * as React from "react";

type SelectContextType = {
  value?: string;
  onValueChange?: (value: string) => void;
};

const SelectContext = React.createContext<SelectContextType>({});

export interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ value, onValueChange, children }) => {
  return (
    <SelectContext.Provider value={{ value, onValueChange }}>{children}</SelectContext.Provider>
  );
};

export const SelectTrigger: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
  <div {...props}>{children}</div>
);

export const SelectValue: React.FC<{ placeholder?: string }> = ({ placeholder }) => {
  return placeholder ? <span className="text-muted-foreground text-sm">{placeholder}</span> : null;
};

export const SelectContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ctx = React.useContext<SelectContextType>(SelectContext);
  const items = React.Children.toArray(children).filter(Boolean) as React.ReactElement[];
  return (
    <select
      className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
      value={ctx.value}
      onChange={(e) => ctx.onValueChange?.(e.target.value)}
    >
      {items}
    </select>
  );
};

export const SelectItem: React.FC<{ value: string; children: React.ReactNode }> = ({ value, children }) => {
  return <option value={value}>{children}</option>;
};