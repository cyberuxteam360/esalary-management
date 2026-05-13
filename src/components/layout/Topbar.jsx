import { Bell, Menu, Search, UserCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";

export default function Topbar({ pages, currentPage, onNavigate }) {
  const currentEntry = pages.find((page) => page.key === currentPage);

  return (
    <header className="glass-panel sticky top-0 z-30 border-b border-border px-4 py-3 shadow-soft lg:px-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="hidden rounded-sm border border-border bg-white px-3 py-2 text-primary lg:inline-flex"
            onClick={() => {}}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">{currentEntry?.label || "Dashboard"}</h1>
            <p className="text-xs text-slate-500">Sistem Pengurusan Gaji</p>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-3 xl:max-w-3xl">
          <div className="w-56 lg:hidden">
            <Select value={currentPage} onChange={(event) => onNavigate(event.target.value)}>
              {pages.map((page) => (
                <option key={page.key} value={page.key}>
                  {page.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input className="rounded-sm pl-9" placeholder="Carian global pekerja, batch gaji, kod gaji atau agensi..." />
          </div>
          <button type="button" className="rounded-sm border border-border bg-white p-2.5 text-primary">
            <Bell className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3 rounded-sm border border-border bg-white px-3 py-2">
            <UserCircle2 className="h-9 w-9 text-primary" />
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">Pn. Nurul Huda</p>
              <Badge className="border-primary/20 bg-primary/10 text-primary">Admin Payroll</Badge>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
