import { useState } from "react";
import { toast } from "sonner";
import { FileSpreadsheet, Printer } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import ReportFilter from "@/components/forms/ReportFilter";
import DataTable from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const reportCards = [
  "Laporan Senarai Fail",
  "Laporan Fail Mengikut Kategori",
  "Laporan Fail Mengikut Lokasi",
  "Laporan Fail Dipinjam",
  "Laporan Fail Mengikut Status",
  "Laporan Fail Lewat Dipulangkan",
  "Laporan Penerimaan Fail",
  "Laporan Pemulangan Fail",
  "Laporan Pergerakan Fail",
  "Laporan Migrasi IRMS",
  "Audit Trail Pengguna",
];

export default function ReportsAuditPage({ auditTrail }) {
  const [loading, setLoading] = useState(false);
  const runAction = (message) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success(message);
    }, 800);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Laporan & Audit Trail"]}
        title="Laporan & Audit Trail"
        description="Jana laporan operasi fail dan semak aktiviti pengguna untuk tujuan kawalan dan audit."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {reportCards.map((card) => (
          <Card key={card} className="transition-transform hover:-translate-y-0.5">
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <p className="text-sm text-slate-500">Jenis Laporan</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">{card}</h3>
              </div>
              <Button variant="outline" onClick={() => runAction(`${card} berjaya dijana.`)}>Jana</Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <ReportFilter
        actions={
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => runAction("Laporan operasi fail berjaya dijana.")}>{loading ? "Menjana..." : "Jana Laporan"}</Button>
            <Button variant="outline" onClick={() => runAction("Export PDF berjaya dijana.")}>Export PDF</Button>
            <Button variant="outline" onClick={() => runAction("Export Excel berjaya dijana.")}><FileSpreadsheet className="h-4 w-4" />Export Excel</Button>
            <Button variant="secondary" onClick={() => runAction("Paparan cetakan berjaya dijana.")}><Printer className="h-4 w-4" />Cetak</Button>
          </div>
        }
      />
      <DataTable
        columns={[
          { key: "dateTime", header: "Tarikh & Masa" },
          { key: "user", header: "Pengguna" },
          { key: "role", header: "Peranan" },
          { key: "module", header: "Modul" },
          { key: "activity", header: "Aktiviti" },
          { key: "fileNo", header: "No. Fail" },
          { key: "referenceNo", header: "No. Rujukan" },
          { key: "ipAddress", header: "IP Address" },
          { key: "remarks", header: "Catatan" },
        ]}
        data={auditTrail}
      />
    </div>
  );
}
