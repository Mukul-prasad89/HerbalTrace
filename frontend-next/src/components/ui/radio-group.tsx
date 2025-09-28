"use client";
import * as React from "react";

type RadioGroupContextType = {
  value?: string;
  onValueChange?: (value: string) => void;
};

const RadioGroupContext = React.createContext<RadioGroupContextType>({});

export const RadioGroup: React.FC<{ value?: string; onValueChange?: (value: string) => void; children: React.ReactNode }>
  = ({ value, onValueChange, children }) => (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div className="grid gap-2">{children}</div>
    </RadioGroupContext.Provider>
  );

export const RadioGroupItem: React.FC<{ value: string; id?: string } & React.InputHTMLAttributes<HTMLInputElement>>
  = ({ value, id, ...props }) => {
    const ctx = React.useContext(RadioGroupContext);
    const checked = ctx.value === value;
    return (
      <input
        type="radio"
        id={id}
        value={value}
        checked={checked}
        onChange={() => ctx.onValueChange?.(value)}
        {...props}
      />
    );
  };