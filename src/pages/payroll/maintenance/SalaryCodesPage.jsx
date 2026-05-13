import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Trash2, WalletCards } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import payrollStorageService from "@/services/payrollStorageService";
import SalaryCodeFormDialog from "@/components/payroll/SalaryCodeFormDialog";

const blankSalaryCode = {
  salaryCode: "",
  salaryName: "",
  type: "Pendapatan",
  category: "Tetap",
  calculationType: "Fixed Amount",
  defaultAmount: "",
  defaultPercentage: "",
  formula: "",
  costCenter: "",
  accountCodeDebit: "",
  accountCodeCredit: "",
  debitCreditType: "DR",
  agencyCode: "",
  agencyCostCenter: "",
  agencyAccountCodeDebit: "",
  agencyAccountCodeCredit: "",
  processingFeePercentage: "",
  status: "Aktif",
};

export default function SalaryCodesPage() {
  payrollStorageService.seedIfEmpty();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dialogState, setDialogState] = useState({ open: false, record: null });
  const [viewRecord, setViewRecord] = useState(null);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [version, setVersion] = useState(0);

  const records = payrollStorageService.getAll("payroll_salary_codes");
  const integrationReferenceData = payrollStorageService.getIntegrationReferenceData();

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesKeyword = !keyword || [record.salaryCode, record.salaryName].join(" ").toLowerCase().includes(keyword);
      const matchesType = !typeFilter || record.type === typeFilter;
      const matchesStatus = !statusFilter || record.status === statusFilter;
      return matchesKeyword && matchesType && matchesStatus;
    });
  }, [records, search, statusFilter, typeFilter, version]);

  const handleSave = (payload) => {
    const selectedAccountCode =
      payload.debitCreditType === "CR" ? payload.accountCodeCredit : payload.accountCodeDebit;
    const normalized = {
      ...payload,
      defaultAmount: Number(payload.defaultAmount || 0),
      defaultPercentage: Number(payload.defaultPercentage || 0),
      processingFeePercentage: Number(payload.processingFeePercentage || 0),
      accountCodeDebit: payload.accountCodeDebit,
      accountCodeCredit: payload.accountCodeCredit,
      accountCode: selectedAccountCode,
      votDebit: payload.accountCodeDebit,
      votCredit: payload.accountCodeCredit,
      debitCreditType: payload.debitCreditType,
      hasAgency: Boolean(payload.hasAgency),
      agencyCostCenter: payload.agencyCostCenter || "",
      agencyAccountCodeDebit: payload.agencyAccountCodeDebit || "",
      agencyAccountCodeCredit: payload.agencyAccountCodeCredit || "",
      agencyVotDebit: payload.agencyAccountCodeDebit || "",
      agencyVotCredit: payload.agencyAccountCodeCredit || "",
      includeInNetSalary: true,
      includeInBankFile: true,
      includeInLedger: true,
    };

    if (dialogState.record?.id) {
      payrollStorageService.update("payroll_salary_codes", dialogState.record.id, normalized);
      toast.success("Kod gaji berjaya dikemaskini.");
    } else {
      payrollStorageService.create("payroll_salary_codes", normalized);
      toast.success("Kod gaji baharu berjaya ditambah.");
    }
    setVersion((current) => current + 1);
  };

  const handleDelete = () => {
    if (!deleteRecord) return;
    payrollStorageService.remove("payroll_salary_codes", deleteRecord.id);
    toast.success("Kod gaji berjaya dipadam.");
    setDeleteRecord(null);
    setVersion((current) => current + 1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Payroll", "Penyelenggaraan", "Kod Gaji"]}
        title="Penyelenggaraan Kod Gaji"
        description="Selenggara kod pendapatan, potongan, bonus dan GCR untuk payroll prototype menggunakan localStorage."
        actionLabel="Add New"
        actionIcon={Plus}
        onAction={() => setDialogState({ open: true, record: null })}
      />

      <SearchFilterBar
        title="Carian & Penapis Kod Gaji"
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => {
          setTypeFilter("");
          setStatusFilter("");
        }}
        filters={[
          { label: "Jenis Kod", type: "select", value: typeFilter, onChange: setTypeFilter, options: ["Pendapatan", "Potongan", "Caruman Majikan", "Tuntutan", "Bonus", "GCR"] },
          { label: "Status", type: "select", value: statusFilter, onChange: setStatusFilter, options: ["Aktif", "Tidak Aktif"] },
        ]}
        actions={<p className="text-sm text-slate-500">{filteredRecords.length} kod gaji</p>}
      />

      {filteredRecords.length ? (
        <DataTable
          columns={[
            { key: "salaryCode", header: "Kod" },
            { key: "salaryName", header: "Nama Kod Gaji" },
            { key: "type", header: "Jenis Kod" },
            { key: "category", header: "Kategori" },
            { key: "calculationType", header: "Cara Kiraan" },
            { key: "agencyCode", header: "Kod Agensi", render: (row) => row.agencyCode || "-" },
            { key: "processingFeePercentage", header: "Fee Proses (%)", render: (row) => Number(row.processingFeePercentage || 0).toFixed(2) },
            { key: "debitCreditType", header: "Default D/C", render: (row) => row.debitCreditType || "-" },
            { key: "accountCodeDebit", header: "Kod Akaun Debit", render: (row) => row.accountCodeDebit || row.votDebit || row.accountCode || "-" },
            { key: "accountCodeCredit", header: "Kod Akaun Credit", render: (row) => row.accountCodeCredit || row.votCredit || row.accountCode || "-" },
            { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            {
              key: "action",
              header: "Tindakan",
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setViewRecord(row)}>
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDialogState({ open: true, record: row })}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteRecord(row)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
          data={filteredRecords}
        />
      ) : (
        <EmptyState
          icon={WalletCards}
          title="Tiada kod gaji"
          description="Tambah kod gaji aktif untuk digunakan dalam salary breakdown dan batch payroll."
          actionLabel="Tambah Kod Gaji"
          onAction={() => setDialogState({ open: true, record: null })}
        />
      )}

      <SalaryCodeFormDialog
        open={dialogState.open}
        onClose={() => setDialogState({ open: false, record: null })}
        title={dialogState.record ? "Edit Kod Gaji" : "Tambah Kod Gaji"}
        description="Field akan dipaparkan mengikut dropdown cara kiraan, dan rujukan integrasi dibaca daripada mock API tempatan."
        initialValues={dialogState.record || blankSalaryCode}
        optionSets={integrationReferenceData}
        onSubmit={handleSave}
      />

      {viewRecord ? (
        <Card>
          <CardContent className="grid gap-4 p-5 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Gaji</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.salaryCode}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Nama</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.salaryName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
              <div className="mt-1">
                <StatusBadge status={viewRecord.status} />
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Jenis</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.type}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Cara Kiraan</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.calculationType}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kategori</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.category}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Default Debit / Credit</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.debitCreditType || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Agensi</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.agencyCode || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Fee Proses Agensi (%)</p>
              <p className="mt-1 font-semibold text-slate-900">{Number(viewRecord.processingFeePercentage || 0).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Pusat Kos Agensi</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.agencyCostCenter || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Pusat Kos</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.costCenter || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Akaun Debit</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.accountCodeDebit || viewRecord.votDebit || viewRecord.accountCode || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Akaun Credit</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.accountCodeCredit || viewRecord.votCredit || viewRecord.accountCode || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Akaun Debit Agensi</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.agencyAccountCodeDebit || viewRecord.agencyVotDebit || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Kod Akaun Credit Agensi</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.agencyAccountCodeCredit || viewRecord.agencyVotCredit || "-"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Formula</p>
              <p className="mt-1 font-semibold text-slate-900">{viewRecord.formula || "-"}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteRecord)}
        title="Delete Kod Gaji"
        description={`Padam kod gaji ${deleteRecord?.salaryCode || ""} - ${deleteRecord?.salaryName || ""}?`}
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteRecord(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
