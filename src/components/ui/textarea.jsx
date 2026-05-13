import React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[110px] w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-primary/40 focus:ring-2 focus:ring-primary/10",
      className,
    )}
    {...props}
  />
));

Textarea.displayName = "Textarea";
