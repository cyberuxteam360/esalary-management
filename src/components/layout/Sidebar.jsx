import {
  ChevronDown,
  ChevronRight,
  BarChart3,
  Database,
  Home,
  Layers3,
  Settings2,
  Users,
  ClipboardPenLine,
  WalletCards,
  Landmark,
  BriefcaseBusiness,
  ReceiptText,
  FileBarChart2,
  SlidersHorizontal,
  FolderKanban,
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const iconMap = {
  "payroll-dashboard": Home,
  "payroll-maintenance": Settings2,
  "payroll-employees": Users,
  "payroll-salary-codes": WalletCards,
  "payroll-payment-methods": WalletCards,
  "payroll-banks": Landmark,
  "payroll-integrations": Database,
  "payroll-agencies": BriefcaseBusiness,
  "payroll-monthly": ReceiptText,
  "payroll-monthly-process": ReceiptText,
  "payroll-salary-breakdown": FileBarChart2,
  "payroll-monthly-verification": ClipboardPenLine,
  "payroll-agency-payments": Landmark,
  "payroll-bonus": ReceiptText,
  "payroll-bonus-process": ReceiptText,
  "payroll-bonus-verification": ClipboardPenLine,
  "payroll-bonus-agencies": Landmark,
  "payroll-gcr": ReceiptText,
  "payroll-gcr-process": ReceiptText,
  "payroll-gcr-verification": ClipboardPenLine,
  "payroll-gcr-agencies": Landmark,
  "payroll-integration-hub": Database,
  "payroll-budget-check": BarChart3,
  "payroll-voucher": ReceiptText,
  "payroll-ledger": FileBarChart2,
  "payroll-mt940": Database,
  "payroll-bank-text-file": FileBarChart2,
  "payroll-integration-log": Database,
  "payroll-reports": FileBarChart2,
  "payroll-report-salary": FileBarChart2,
  "payroll-report-deduction": FileBarChart2,
  "payroll-report-agency": FileBarChart2,
  "payroll-report-bonus": FileBarChart2,
  "payroll-report-gcr": FileBarChart2,
  "payroll-report-ledger": FileBarChart2,
  "payroll-report-audit": FileBarChart2,
  "payroll-settings": SlidersHorizontal,
  "payroll-role-permission": Users,
  "payroll-system-parameter": SlidersHorizontal,
  "payroll-demo-data": Database,
};

export default function Sidebar({ navigation, currentPage, onNavigate }) {
  const defaultOpen = useMemo(
    () =>
      navigation
        .filter((item) => item.children?.some((child) => child.key === currentPage))
        .reduce((acc, item) => ({ ...acc, [item.key]: true }), {}),
    [currentPage, navigation],
  );
  const [openGroups, setOpenGroups] = useState({
    "payroll-maintenance": true,
    "payroll-monthly": true,
    "payroll-bonus": true,
    "payroll-gcr": true,
    "payroll-integration-hub": true,
    "payroll-reports": true,
    "payroll-settings": true,
    ...defaultOpen,
  });

  const toggleGroup = (groupKey) => {
    setOpenGroups((current) => ({ ...current, [groupKey]: !current[groupKey] }));
  };

  return (
    <aside className="hidden w-[310px] flex-col border-r border-border bg-[#f7f5f9] lg:flex">
      <nav className="space-y-1 px-0 py-2">
        {navigation.map((item) => {
          const Icon = iconMap[item.key] || Layers3;
          const isActive = currentPage === item.key;
          const hasChildren = Boolean(item.children?.length);
          const isGroupOpen = openGroups[item.key];
          const hasActiveChild = item.children?.some((child) => child.key === currentPage);

          if (!hasChildren) {
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={cn(
                  "flex w-full items-center gap-3 border-b border-white/10 bg-primary px-5 py-4 text-left text-sm text-white transition-colors",
                  isActive ? "bg-[#6f4697]" : "hover:bg-[#8c63b1]",
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          }

          return (
            <div key={item.key} className="space-y-0">
              <button
                type="button"
                onClick={() => toggleGroup(item.key)}
                className={cn(
                  "flex w-full items-center justify-between border-b border-white/10 bg-primary px-5 py-4 text-left text-sm text-white transition-colors",
                  hasActiveChild || isGroupOpen ? "bg-[#6f4697]" : "hover:bg-[#8c63b1]",
                )}
              >
                <span className="flex items-center gap-3 font-medium">
                  {item.label}
                </span>
                {isGroupOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {isGroupOpen && (
                <div className="bg-[#ede6f3] py-1">
                  {item.children.map((child) => {
                    const ChildIcon = iconMap[child.key] || FolderKanban;
                    const childActive = currentPage === child.key;
                    return (
                      <button
                        key={child.key}
                        type="button"
                        onClick={() => onNavigate(child.key)}
                        className={cn(
                          "flex w-full items-center gap-3 px-6 py-3 text-left text-sm text-slate-700 transition-colors",
                          childActive ? "bg-white font-semibold text-primary" : "hover:bg-white/70",
                        )}
                      >
                        <ChildIcon className={cn("h-4 w-4", childActive ? "text-primary" : "text-slate-500")} />
                        <span>{child.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-border bg-white px-5 py-4 text-xs text-slate-500">
        <p className="font-semibold text-slate-700">Sistem Pengurusan Gaji</p>
        <p className="mt-1">Dashboard gaji dipaparkan sebagai paparan utama</p>
      </div>
    </aside>
  );
}
