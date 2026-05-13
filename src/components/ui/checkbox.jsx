import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ checked, onCheckedChange, label, className, disabled = false }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!disabled) onCheckedChange?.(!checked);
      }}
      disabled={disabled}
      className={cn("flex items-center gap-3 text-left", disabled && "cursor-not-allowed opacity-60", className)}
    >
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded border",
          checked ? "border-primary bg-primary text-white" : "border-border bg-white text-transparent",
        )}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </button>
  );
}
