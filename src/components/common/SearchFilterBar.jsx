import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SearchFilterBar({
  title = "Carian & Penapis",
  filters = [],
  actions,
  onSearchChange,
  searchValue,
  onReset,
}) {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle>{title}</CardTitle>
          <Button size="icon" variant={open ? "secondary" : "outline"} onClick={() => setOpen((current) => !current)}>
            {open ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          {actions}
        </div>
      </CardHeader>
      <CardContent className={cn("transition-all", open ? "grid gap-4 md:grid-cols-2 xl:grid-cols-4" : "pt-0")}>
        {open ? (
          <>
            <div className="relative xl:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari rekod..."
                className="pl-9"
                value={searchValue ?? ""}
                onChange={(event) => onSearchChange?.(event.target.value)}
              />
            </div>
            {filters.map((filter) =>
              filter.type === "select" ? (
                <Select
                  key={filter.label}
                  value={filter.value ?? ""}
                  onChange={(event) => filter.onChange?.(event.target.value)}
                >
                  <option value="">{filter.placeholder || filter.label}</option>
                  {filter.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
              ) : (
                <Input
                  key={filter.label}
                  placeholder={filter.placeholder || filter.label}
                  type={filter.inputType || "text"}
                  value={filter.value ?? ""}
                  onChange={(event) => filter.onChange?.(event.target.value)}
                />
              ),
            )}
            <div className="flex items-center gap-3">
              <Button className="flex-1">
                <SlidersHorizontal className="h-4 w-4" />
                Tapis
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  onSearchChange?.("");
                  onReset?.();
                }}
              >
                Set Semula
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 pt-0 text-sm text-slate-500">
            <Search className="h-4 w-4" />
            Klik ikon kanta untuk buka carian dan penapis.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
