import React from "react";
import { cn } from "@/lib/utils";

export function Sheet({ open, children }) {
  if (!open) return null;
  return <>{children}</>;
}

export function SheetContent({ className, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40">
      <div className={cn("absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white shadow-soft", className)}>
        {children}
      </div>
    </div>
  );
}
