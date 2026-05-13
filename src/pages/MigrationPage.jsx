import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DatabaseZap, Upload } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Stepper from "@/components/common/Stepper";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MigrationPage({ migrationRecords }) {
  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmImport, setConfirmImport] = useState(false);
  const summary = useMemo(
    () => ({
      total: migrationRecords.length,
      berjaya: migrationRecords.filter((item) => item.statusCheck === "Berjaya Import").length,
      ralat: migrationRecords.filter((item) => ["Data Tidak Lengkap", "Lokasi Tidak Sah"].includes(item.statusCheck)).length,
      duplikasi: migrationRecords.filter((item) => item.statusCheck === "Duplikasi").length,
      semakan: migrationRecords.filter((item) => item.statusCheck === "Perlu Semakan").length,
    }),
    [migrationRecords],
  );

  const handleValidate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setActiveStep(2);
      toast.success("Semakan data IRMS selesai");
    }, 900);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Migrasi Data IRMS"]}
        title="Migrasi Data IRMS"
        description="Semak, sahkan dan import rekod fail lama daripada IRMS ke dalam SAGA MBSJ."
      />
      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
        Data migrasi perlu disemak untuk mengelakkan duplikasi No. Fail, maklumat tidak lengkap dan lokasi simpanan tidak sah.
      </div>
      <Card>
        <CardContent className="p-6">
          <Stepper
            activeStep={activeStep}
            steps={["Upload Data IRMS", "Semak & Validasi", "Betulkan Ralat", "Import Ke SAGA", "Selesai"]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Kawalan Migrasi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline">Download Template</Button>
          <Button variant="outline"><Upload className="h-4 w-4" />Upload Excel/CSV Dummy</Button>
          <Button onClick={handleValidate} disabled={loading}>{loading ? "Menyemak..." : "Semak Data"}</Button>
          <Button variant="secondary" onClick={() => setConfirmImport(true)}><DatabaseZap className="h-4 w-4" />Import Data Sah</Button>
          <Button variant="outline">Muat Turun Log Ralat</Button>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <SummaryCard label="Jumlah Rekod" value={summary.total} />
        <SummaryCard label="Berjaya" value={summary.berjaya} />
        <SummaryCard label="Ralat" value={summary.ralat} />
        <SummaryCard label="Duplikasi" value={summary.duplikasi} />
        <SummaryCard label="Perlu Semakan" value={summary.semakan} />
      </div>
      <DataTable
        columns={[
          { key: "no", header: "No.", render: (_, index) => index + 1 },
          { key: "oldFileNo", header: "No. Fail Lama" },
          { key: "newFileNo", header: "No. Fail Baharu" },
          { key: "title", header: "Tajuk Fail" },
          { key: "category", header: "Kategori" },
          { key: "location", header: "Lokasi" },
          { key: "statusCheck", header: "Status Semakan", render: (row) => <StatusBadge status={row.statusCheck} /> },
          { key: "errorMessage", header: "Catatan Ralat" },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => toast.info(`Butiran ${row.oldFileNo} dipaparkan.`)}>Lihat</Button>
                {["Data Tidak Lengkap", "Lokasi Tidak Sah", "Perlu Semakan"].includes(row.statusCheck) ? (
                  <Button size="sm" onClick={() => toast.success(`Rekod ${row.oldFileNo} dibuka untuk pembetulan.`)}>Betulkan</Button>
                ) : (
                  <Button size="sm" onClick={() => toast.success(`Rekod ${row.oldFileNo} sedia untuk import.`)}>Import</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => toast.info(`Rekod ${row.oldFileNo} ditandakan untuk diabaikan.`)}>Abaikan</Button>
              </div>
            ),
          },
        ]}
        data={migrationRecords}
      />
      <ConfirmDialog
        open={confirmImport}
        title="Import Data Sah"
        description="Adakah anda pasti untuk mengimport semua rekod sah daripada IRMS ke SAGA?"
        confirmLabel="Import"
        onClose={() => setConfirmImport(false)}
        onConfirm={() => {
          setConfirmImport(false);
          setActiveStep(4);
          toast.success("Data sah berjaya diimport ke SAGA");
        }}
      />
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  );
}
