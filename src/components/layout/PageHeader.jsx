import { Button } from "@/components/ui/button";
import BreadcrumbNav from "./BreadcrumbNav";

export default function PageHeader({ breadcrumbItems, title, description, actionLabel, onAction, actionIcon: Icon }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border bg-transparent pb-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <BreadcrumbNav items={breadcrumbItems} />
          <div>
            <h1 className="text-[1.7rem] font-semibold text-slate-900">{title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-500">{description}</p>
          </div>
        </div>
        {actionLabel && (
          <Button onClick={onAction} className="rounded-sm">
            {Icon && <Icon className="h-4 w-4" />}
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
