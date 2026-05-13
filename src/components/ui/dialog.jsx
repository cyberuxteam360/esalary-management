import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

function Dialog({ open, children }) {
  if (!open) return null;
  return <>{children}</>;
}

function DialogContent({ className, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
      <div className={cn("max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-soft", className)}>
        {children}
      </div>
    </div>
  );
}

function DialogHeader({ className, ...props }) {
  return <div className={cn("border-b border-border px-6 py-4", className)} {...props} />;
}

function DialogTitle({ className, ...props }) {
  return <h3 className={cn("text-lg font-semibold text-slate-900", className)} {...props} />;
}

function DialogDescription({ className, ...props }) {
  return <p className={cn("mt-1 text-sm text-slate-500", className)} {...props} />;
}

function DialogFooter({ className, ...props }) {
  return <div className={cn("flex flex-wrap justify-end gap-3 border-t border-border px-6 py-4", className)} {...props} />;
}

function DialogClose({ children, onClick }) {
  return (
    <Button variant="outline" onClick={onClick}>
      {children || "Tutup"}
    </Button>
  );
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle };
