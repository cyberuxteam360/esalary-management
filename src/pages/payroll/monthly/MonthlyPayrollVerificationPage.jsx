import { useMemo, useState } from "react";
import { CheckCircle2, Eye, XCircle } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import payrollStorageService from "@/services/payrollStorageService";
import { formatCurrency } from "@/utils/payrollUtils";

export default function MonthlyPayrollVerificationPage() {
  payrollStorageService.seedIfEmpty();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewBatch, setViewBatch] = useState(null);
  const [version, setVersion] = useState(0);

  const batches = payrollStorageService
    .getAll("payroll_batches")
    .filter((batch) => batch.batchType === "MONTHLY_SALARY");

  const filteredBatches = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return batches.filter((batch) => {
      const matchesKeyword = !keyword || [batch.batchNo, batch.description, batch.department, batch.status].join(" ").toLowerCase().includes(keyword);
      const matchesStatus = !statusFilter || batch.status === statusFilter;
      return matchesKeyword && matchesStatus;
    });
  }, [batches, search, statusFilter, version]);

  const updateBatchStatus = (batch, status) => {
    payrollStorageService.update("payroll_batches", batch.id, {
      status,
      updatedAt: new Date().toISOString(),
      approvedAt: status === "Approved" ? new Date().toISOString() : "",
    });
    payrollStorageService.addAuditTrail(
      status === "Approved" ? "APPROVE_PAYROLL" : "REJECT_PAYROLL",
      "payroll_batches",
      `${batch.batchNo} ditukar kepada status ${status}.`,
      batch.status,
      status,
    );
    toast.success(status === "Approved" ? "Batch payroll berjaya diluluskan." : "Batch payroll telah direject.");
    setVersion((current) => current + 1);
    setViewBatch(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Gaji Bulanan", "Pengesahan Pembayaran Gaji"]}
        title="Pengesahan Pembayaran Gaji"
        description="Semak draft payroll yang dihantar dari Proses Bayaran Gaji sebelum approval."
      />

      <SearchFilterBar
        title="Carian Batch Approval"
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => {
          setSearch("");
          setStatusFilter("");
        }}
        filters={[
          {
            label: "Status",
            type: "select",
            value: statusFilter,
            onChange: setStatusFilter,
            options: ["Draft", "Pending Verification", "Approved", "Rejected", "Verified", "Completed"],
          },
        ]}
        actions={<p className="text-sm text-slate-500">{filteredBatches.length} batch</p>}
      />

      <DataTable
        columns={[
          { key: "batchNo", header: "Batch No" },
          { key: "description", header: "Keterangan" },
          { key: "month", header: "Bulan/Tahun", render: (row) => `${row.month}/${row.year}` },
          { key: "employees", header: "Bil. Pekerja", render: (row) => row.employees?.length || row.salaryBreakdownList?.length || 0 },
          { key: "totalGross", header: "Gaji Kasar", render: (row) => formatCurrency(row.totalGross) },
          { key: "totalDeduction", header: "Potongan", render: (row) => formatCurrency(row.totalDeduction) },
          { key: "totalNet", header: "Gaji Bersih", render: (row) => formatCurrency(row.totalNet) },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setViewBatch(row)}>
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Button>
                <Button size="sm" variant="outline" onClick={() => updateBatchStatus(row, "Approved")}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </Button>
                <Button size="sm" variant="ghost" onClick={() => updateBatchStatus(row, "Rejected")}>
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </Button>
              </div>
            ),
          },
        ]}
        data={filteredBatches}
        emptyMessage="Tiada batch payroll untuk pengesahan."
      />

      {viewBatch ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Ringkasan Batch: {viewBatch.batchNo}</CardTitle>
            <Button variant="outline" onClick={() => setViewBatch(null)}>Tutup</Button>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={[
                { key: "staffNumber", header: "No. Pekerja" },
                { key: "staffName", header: "Nama" },
                { key: "departmentCode", header: "Jabatan" },
                { key: "subIncomeTotal", header: "Gaji Kasar", render: (row) => formatCurrency(row.subIncomeTotal) },
                { key: "subDeductTotal", header: "Potongan", render: (row) => formatCurrency(row.subDeductTotal) },
                { key: "subNetTotal", header: "Gaji Bersih", render: (row) => formatCurrency(row.subNetTotal) },
              ]}
              data={viewBatch.salaryBreakdownList || []}
              emptyMessage="Tiada pecahan pekerja untuk batch ini."
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
