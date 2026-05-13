import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function StatCard({ icon: Icon, title, value, description, tone = "text-primary" }) {
  return (
    <Card className="transition-transform hover:-translate-y-0.5">
      <CardContent className="flex items-start justify-between p-5">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {description}
          </p>
        </div>
        <div className={`rounded-2xl bg-slate-100 p-3 ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
