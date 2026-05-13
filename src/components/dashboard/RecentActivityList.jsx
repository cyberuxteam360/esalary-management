import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RecentActivityList({ items }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aktiviti Terkini</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-border p-4">
            <p className="text-sm font-semibold text-slate-900">{item.activity}</p>
            <p className="mt-1 text-sm text-slate-500">
              {item.user} • {item.module}
            </p>
            <p className="mt-2 text-xs text-slate-400">{item.dateTime}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
