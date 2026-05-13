import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Stepper({ steps, activeStep }) {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      {steps.map((step, index) => {
        const isComplete = index < activeStep;
        const isActive = index === activeStep;
        return (
          <div key={step} className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold",
                isComplete && "border-emerald-200 bg-emerald-50 text-emerald-700",
                isActive && "border-primary bg-primary text-white",
                !isComplete && !isActive && "border-border bg-white text-slate-400",
              )}
            >
              {isComplete ? <Check className="h-4 w-4" /> : index + 1}
            </div>
            <span className={cn("text-sm font-medium", isActive ? "text-primary" : "text-slate-500")}>{step}</span>
          </div>
        );
      })}
    </div>
  );
}
