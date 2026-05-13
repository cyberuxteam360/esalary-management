import React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Breadcrumb({ items, className }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 text-sm text-slate-500", className)}>
      {items.map((item, index) => (
        <React.Fragment key={`${item}-${index}`}>
          <span className={index === items.length - 1 ? "font-medium text-slate-700" : ""}>{item}</span>
          {index < items.length - 1 && <ChevronRight className="h-4 w-4" />}
        </React.Fragment>
      ))}
    </div>
  );
}
