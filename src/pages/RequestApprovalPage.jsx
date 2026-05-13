import { useMemo, useState } from "react";
import { CheckCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable from "@/components/common/DataTable";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import StatusBadge from "@/components/common/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statusOptions = ["Menunggu Kelulusan", "Diluluskan", "Sedia Untuk Serahan", "Ditolak", "Selesai"];
const purposeOptions = ["Semua Tujuan", "Semakan", "Penilaian", "Audit", "Kemaskini Maklumat", "Mesyuarat"];

export default function RequestApprovalPage({ loanRequests, onUpdateRequest }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [purposeFilter, setPurposeFilter] = useState("Semua Tujuan");
  const [actionState, setActionState] = useState(null);

  const unitOptions = useMemo(
    () => ["Semua Jabatan", ...new Set(loanRequests.map((item) => item.unit).filter(Boolean))],
    [loanRequests],
  );
  const [unitFilter, setUnitFilter] = useState("Semua Jabatan");

  const filteredRequests = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return loanRequests.filter((item) => {
      const matchesKeyword =
        !keyword ||
        [
          item.requestNo,
          item.fileNo,
          item.referenceNo,
          item.title,
          item.applicant,
          item.unit,
          item.purpose,
          item.status,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(keyword));

      const matchesStatus = statusFilter === "Semua Status" || item.status === statusFilter;
      const matchesPurpose = purposeFilter === "Semua Tujuan" || item.purpose === purposeFilter;
      const matchesUnit = unitFilter === "Semua Jabatan" || item.unit === unitFilter;

      return matchesKeyword && matchesStatus && matchesPurpose && matchesUnit;
    });
  }, [loanRequests, purposeFilter, searchTerm, statusFilter, unitFilter]);

  const summary = useMemo(
    () => ({
      total: loanRequests.length,
      pending: loanRequests.filter((item) => item.status === "Menunggu Kelulusan").length,
      approved: loanRequests.filter((item) => ["Diluluskan", "Sedia Untuk Serahan"].includes(item.status)).length,
      completed: loanRequests.filter((item) => item.status === "Selesai").length,
    }),
    [loanRequests],
  );

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("Semua Status");
    setPurposeFilter("Semua Tujuan");
    setUnitFilter("Semua Jabatan");
  };

  const handleConfirm = () => {
    if (!actionState) return;
    onUpdateRequest?.(actionState.row.id, actionState.nextStatus);
    toast.success(`Status ${actionState.row.requestNo} dikemaskini kepada ${actionState.nextStatus}.`);
    setActionState(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Pengurusan Fail", "Pengesahan Permohonan"]}
        title="Pengesahan Permohonan"
        description="Semak senarai permohonan fail, tapis mengikut keperluan, dan kemaskini status permohonan mengikut tindakan semasa."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Jumlah Permohonan" value={summary.total} />
        <SummaryCard label="Menunggu Kelulusan" value={summary.pending} tone="amber" />
        <SummaryCard label="Dalam Tindakan" value={summary.approved} tone="blue" />
        <SummaryCard label="Selesai" value={summary.completed} tone="emerald" />
      </div>

      <SearchFilterBar
        title="Carian & Penapis"
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        onReset={resetFilters}
        filters={[
          {
            type: "select",
            label: "Status Permohonan",
            placeholder: "Semua Status",
            options: statusOptions,
            value: statusFilter === "Semua Status" ? "" : statusFilter,
            onChange: (value) => setStatusFilter(value || "Semua Status"),
          },
          {
            type: "select",
            label: "Tujuan Permohonan",
            placeholder: "Semua Tujuan",
            options: purposeOptions.filter((option) => option !== "Semua Tujuan"),
            value: purposeFilter === "Semua Tujuan" ? "" : purposeFilter,
            onChange: (value) => setPurposeFilter(value || "Semua Tujuan"),
          },
          {
            type: "select",
            label: "Jabatan / Unit",
            placeholder: "Semua Jabatan",
            options: unitOptions.filter((option) => option !== "Semua Jabatan"),
            value: unitFilter === "Semua Jabatan" ? "" : unitFilter,
            onChange: (value) => setUnitFilter(value || "Semua Jabatan"),
          },
        ]}
      />

      <DataTable
        columns={[
          { key: "requestNo", header: "No Permohonan" },
          { key: "fileNo", header: "No Fail" },
          { key: "referenceNo", header: "No Rujukan" },
          { key: "title", header: "Tajuk Fail" },
          { key: "applicant", header: "Pemohon" },
          { key: "unit", header: "Jabatan / Unit" },
          { key: "purpose", header: "Tujuan Permohonan" },
          { key: "requiredDate", header: "Tarikh Diperlukan" },
          { key: "expectedReturnDate", header: "Tarikh Jangka Pulang" },
          { key: "requestDate", header: "Tarikh Mohon" },
          { key: "status", header: "Status Permohonan", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => <ActionButtons row={row} onAction={setActionState} />,
          },
        ]}
        data={filteredRequests}
        emptyMessage="Tiada permohonan ditemui berdasarkan carian dan penapis semasa."
      />

      <ConfirmDialog
        open={Boolean(actionState)}
        title="Sahkan Tindakan Permohonan"
        description={`Adakah anda pasti untuk menukar status ${actionState?.row?.requestNo} kepada ${actionState?.nextStatus}?`}
        confirmLabel={actionState?.nextStatus || "Sahkan"}
        onClose={() => setActionState(null)}
        onConfirm={handleConfirm}
        danger={actionState?.nextStatus === "Ditolak"}
      />
    </div>
  );
}

function ActionButtons({ row, onAction }) {
  if (row.status === "Menunggu Kelulusan") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onAction({ row, nextStatus: "Diluluskan" })}>
          <CheckCheck className="h-4 w-4" />
          Luluskan
        </Button>
        <Button size="sm" variant="outline" onClick={() => onAction({ row, nextStatus: "Ditolak" })}>
          <XCircle className="h-4 w-4" />
          Tolak
        </Button>
      </div>
    );
  }

  if (row.status === "Diluluskan") {
    return (
      <Button size="sm" variant="outline" onClick={() => onAction({ row, nextStatus: "Sedia Untuk Serahan" })}>
        Tanda Sedia
      </Button>
    );
  }

  if (row.status === "Sedia Untuk Serahan") {
    return (
      <Button size="sm" variant="outline" onClick={() => onAction({ row, nextStatus: "Selesai" })}>
        Tanda Selesai
      </Button>
    );
  }

  return <span className="text-sm text-slate-500">Tiada tindakan</span>;
}
function SummaryCard({ label, value, tone = "slate" }) {
  const toneMap = {
    slate: "border-slate-200 bg-slate-50 text-slate-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };

  return (
    <Card className={toneMap[tone]}>
      <CardContent className="space-y-2 p-5">
        <div className="text-sm font-medium text-slate-600">{label}</div>
        <div className="text-3xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
