import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export function AlertDialog({ open, children }) {
  if (!open) return null;
  return <>{children}</>;
}

export function AlertDialogContent({ className, children }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4">
      <div className={cn("w-full max-w-lg rounded-2xl bg-white shadow-soft", className)}>{children}</div>
    </div>
  );
}

export function AlertDialogHeader({ className, ...props }) {
  return <div className={cn("px-6 py-5", className)} {...props} />;
}

export function AlertDialogTitle({ className, ...props }) {
  return <h4 className={cn("text-lg font-semibold text-slate-900", className)} {...props} />;
}

export function AlertDialogDescription({ className, ...props }) {
  return <p className={cn("mt-2 text-sm text-slate-500", className)} {...props} />;
}

export function AlertDialogFooter({ className, ...props }) {
  return <div className={cn("flex justify-end gap-3 border-t border-border px-6 py-4", className)} {...props} />;
}

export function AlertDialogCancel({ onClick, children }) {
  return (
    <Button variant="outline" onClick={onClick}>
      {children || "Batal"}
    </Button>
  );
}

export function AlertDialogAction({ onClick, variant = "default", children }) {
  return (
    <Button variant={variant} onClick={onClick}>
      {children || "Teruskan"}
    </Button>
  );
}
