import React from "react";
import { cn } from "@/lib/utils";

export function Tabs({ value, onValueChange, children, className }) {
  return <div className={cn("space-y-4", className)} data-value={value}>{children}</div>;
}

export function TabsList({ className, children }) {
  return <div className={cn("flex flex-wrap gap-2 rounded-xl bg-slate-100 p-1", className)}>{children}</div>;
}

export function TabsTrigger({ value, activeValue, onSelect, className, children }) {
  return (
    <button
      className={cn(
        "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
        activeValue === value ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:bg-white/80",
        className,
      )}
      onClick={() => onSelect(value)}
      type="button"
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, activeValue, className, children }) {
  if (value !== activeValue) return null;
  return <div className={cn(className)}>{children}</div>;
}
