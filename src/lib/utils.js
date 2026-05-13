import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function isOverdueFile(record, today = "2026-04-27") {
  if (!record?.expectedReturnDate) return false;

  return (
    record.expectedReturnDate < today &&
    !["Dipulangkan", "Dalam Simpanan", "Arkib", "Draft"].includes(record.status)
  );
}
