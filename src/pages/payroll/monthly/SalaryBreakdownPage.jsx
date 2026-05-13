import { useMemo, useState } from "react";
import { Copy, Eye, FileJson, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import StatusBadge from "@/components/common/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import payrollStorageService from "@/services/payrollStorageService";
import SalaryBreakdownFormDialog from "@/components/payroll/SalaryBreakdownFormDialog";
import {
  buildLedgerSummary,
  computeSalaryBreakdownTotals,
  downloadTextFile,
  flattenBreakdownRecords,
  formatCurrency,
  formatNumber,
  getUniqueValues,
  groupSalaryBreakdownByStaff,
  safeJsonParse,
  validateSalaryBreakdownImport,
} from "@/utils/payrollUtils";

const emptyImportJson = `[
  {
    "staffIdentificationNumber": "",
    "staffName": "",
    "staffNumber": "",
    "subDeductTotal": "0.00",
    "subIncomeTotal": "0.00",
    "subNetTotal": "0.00",
    "accountNumber": "",
    "bankCode": "",
    "departmentCode": "",
    "monthlySalaryBreakdownList": []
  }
]`;

export default function SalaryBreakdownPage() {
  payrollStorageService.seedIfEmpty();

  const [activeTab, setActiveTab] = useState("records");
  const [search, setSearch] = useState("");
  const [dialogState, setDialogState] = useState({ open: false, record: null });
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [jsonPreviewRecord, setJsonPreviewRecord] = useState(null);
  const [selectedPayslipId, setSelectedPayslipId] = useState("");
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState("");
  const [detailFilters, setDetailFilters] = useState({
    staffNumber: "",
    departmentCode: "",
    costCentreCode: "",
    breakdownType: "",
    votCode: "",
    debitCreditType: "",
  });
  const [version, setVersion] = useState(0);

  const records = payrollStorageService.getAll("payroll_monthly_salary_breakdowns");
  const flattenedRows = flattenBreakdownRecords(records);
  const staffSummary = groupSalaryBreakdownByStaff(records);
  const ledger = buildLedgerSummary(records);
  const fullJson = JSON.stringify(records, null, 2);
  const selectedPayslipRecord = records.find((record) => record.id === selectedPayslipId) || records[0];

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return records.filter((record) => {
      if (!keyword) return true;
      return [record.staffNumber, record.staffName, record.staffIdentificationNumber, record.departmentCode]
        .join(" ")
        .toLowerCase()
        .includes(keyword);
    });
  }, [records, search, version]);

  const filteredDetailRows = useMemo(
    () =>
      flattenedRows.filter((row) => {
        return (
          (!detailFilters.staffNumber || row.staffNumber === detailFilters.staffNumber) &&
          (!detailFilters.departmentCode || row.departmentCode === detailFilters.departmentCode) &&
          (!detailFilters.costCentreCode || row.costCentreCode === detailFilters.costCentreCode) &&
          (!detailFilters.breakdownType || row.breakdownType === detailFilters.breakdownType) &&
          (!detailFilters.votCode || row.votCode === detailFilters.votCode) &&
          (!detailFilters.debitCreditType || row.debitCreditType === detailFilters.debitCreditType)
        );
      }),
    [detailFilters, flattenedRows],
  );

  const handleSaveRecord = (payload) => {
    const normalized = {
      ...payload,
      ...computeSalaryBreakdownTotals(payload.monthlySalaryBreakdownList),
    };
    if (dialogState.record?.id) {
      payrollStorageService.update("payroll_monthly_salary_breakdowns", dialogState.record.id, normalized);
      toast.success("Salary breakdown berjaya dikemaskini.");
    } else {
      payrollStorageService.create("payroll_monthly_salary_breakdowns", normalized);
      toast.success("Salary breakdown baharu berjaya disimpan.");
    }
    setVersion((current) => current + 1);
  };

  const handleDelete = () => {
    if (!deleteRecord) return;
    payrollStorageService.remove("payroll_monthly_salary_breakdowns", deleteRecord.id);
    toast.success("Rekod salary breakdown berjaya dipadam.");
    setDeleteRecord(null);
    setVersion((current) => current + 1);
  };

  const handleDuplicate = (record) => {
    payrollStorageService.create("payroll_monthly_salary_breakdowns", {
      ...record,
      id: undefined,
      staffName: `${record.staffName} (Copy)`,
    });
    toast.success("Rekod salary breakdown berjaya diduplikasi.");
    setVersion((current) => current + 1);
  };

  const handleCopyJson = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("JSON berjaya disalin ke clipboard.");
    } catch {
      toast.error("Clipboard tidak tersedia untuk salinan automatik.");
    }
  };

  const handleDownloadJson = () => {
    downloadTextFile("salary-breakdown.json", fullJson);
    toast.success("JSON berjaya dimuat turun.");
  };

  const handleImportJson = () => {
    const parsed = safeJsonParse(importJson);
    const error = validateSalaryBreakdownImport(parsed);
    if (error) {
      setImportError(error);
      return;
    }

    const normalized = parsed.map((record) => ({
      ...record,
      monthlySalaryBreakdownList: record.monthlySalaryBreakdownList.map((item) => ({
        ...item,
        amount: formatNumber(item.amount),
      })),
    }));

    window.localStorage.setItem("payroll_monthly_salary_breakdowns", JSON.stringify(normalized));
    payrollStorageService.addAuditTrail("IMPORT", "Salary Breakdown", "Import JSON salary breakdown berjaya.", "", normalized);
    setImportError("");
    setImportJson("");
    toast.success("Import JSON berjaya.");
    setVersion((current) => current + 1);
  };

  const handleResetDemo = () => {
    payrollStorageService.resetDemoData();
    toast.success("Demo data payroll berjaya direset.");
    setVersion((current) => current + 1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Payroll", "Gaji Bulanan", "Salary Breakdown"]}
        title="Salary Breakdown"
        description="Paparan khas untuk rekod parent salary breakdown, ringkasan staff, breakdown detail, ledger view dan JSON import/export berdasarkan struktur guideline yang dikekalkan."
        actionLabel="Add New"
        actionIcon={Plus}
        onAction={() => setDialogState({ open: true, record: null })}
      />

      <Tabs value={activeTab}>
        <TabsList>
          <TabsTrigger value="records" activeValue={activeTab} onSelect={setActiveTab}>Salary Breakdown Records</TabsTrigger>
          <TabsTrigger value="summary" activeValue={activeTab} onSelect={setActiveTab}>Staff Summary</TabsTrigger>
          <TabsTrigger value="detail" activeValue={activeTab} onSelect={setActiveTab}>Breakdown Detail</TabsTrigger>
          <TabsTrigger value="payslip" activeValue={activeTab} onSelect={setActiveTab}>Payslip Draft</TabsTrigger>
          <TabsTrigger value="ledger" activeValue={activeTab} onSelect={setActiveTab}>Ledger View</TabsTrigger>
          <TabsTrigger value="json" activeValue={activeTab} onSelect={setActiveTab}>JSON Preview / Import / Export</TabsTrigger>
        </TabsList>

        <TabsContent value="records" activeValue={activeTab} className="space-y-4">
          <SearchFilterBar
            title="Carian Salary Breakdown"
            searchValue={search}
            onSearchChange={setSearch}
            onReset={() => {}}
            actions={<p className="text-sm text-slate-500">{filteredRecords.length} records</p>}
          />

          {filteredRecords.length ? (
            <DataTable
              columns={[
                { key: "staffNumber", header: "Staff No" },
                { key: "staffName", header: "Staff Name" },
                { key: "staffIdentificationNumber", header: "IC No" },
                { key: "departmentCode", header: "Department Code" },
                { key: "bankCode", header: "Bank Code" },
                { key: "accountNumber", header: "Account Number" },
                { key: "subIncomeTotal", header: "Income Total", render: (row) => formatCurrency(row.subIncomeTotal) },
                { key: "subDeductTotal", header: "Deduct Total", render: (row) => formatCurrency(row.subDeductTotal) },
                { key: "subNetTotal", header: "Net Total", render: (row) => formatCurrency(row.subNetTotal) },
                { key: "itemCount", header: "No. of Breakdown Items", render: (row) => row.monthlySalaryBreakdownList.length },
                {
                  key: "action",
                  header: "Action",
                  render: (row) => (
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => setJsonPreviewRecord(row)}>
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDialogState({ open: true, record: row })}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDuplicate(row)}>
                        <Copy className="h-3.5 w-3.5" />
                        Duplicate
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleCopyJson(JSON.stringify(row, null, 2))}>
                        <FileJson className="h-3.5 w-3.5" />
                        View JSON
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
              icon={FileJson}
              title="Tiada salary breakdown records"
              description="Tambah atau import JSON untuk mula membina prototype salary breakdown."
              actionLabel="Tambah Rekod"
              onAction={() => setDialogState({ open: true, record: null })}
            />
          )}
        </TabsContent>

        <TabsContent value="summary" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "staffNumber", header: "Staff No" },
              { key: "staffName", header: "Staff Name" },
              { key: "staffIdentificationNumber", header: "IC No" },
              { key: "totalIncome", header: "Total Income", render: (row) => formatCurrency(row.totalIncome) },
              { key: "totalDeduction", header: "Total Deduction", render: (row) => formatCurrency(row.totalDeduction) },
              { key: "totalNet", header: "Total Net", render: (row) => formatCurrency(row.totalNet) },
              { key: "numberOfDepartments", header: "Number of Departments" },
              { key: "numberOfCostCentres", header: "Number of Cost Centres" },
              { key: "numberOfBreakdownItems", header: "Number of Breakdown Items" },
            ]}
            data={staffSummary}
            emptyMessage="Tiada data untuk diringkaskan."
          />
        </TabsContent>

        <TabsContent value="detail" activeValue={activeTab} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filter Breakdown Detail</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {[
                { key: "staffNumber", options: getUniqueValues(flattenedRows, (item) => item.staffNumber), label: "Staff" },
                { key: "departmentCode", options: getUniqueValues(flattenedRows, (item) => item.departmentCode), label: "Department Code" },
                { key: "costCentreCode", options: getUniqueValues(flattenedRows, (item) => item.costCentreCode), label: "Cost Centre Code" },
                { key: "breakdownType", options: ["INCOME", "DEDUCT", "PAYABLE", "EMPLOYER_CONTRIBUTION"], label: "Breakdown Type" },
                { key: "votCode", options: getUniqueValues(flattenedRows, (item) => item.votCode), label: "VOT Code" },
                { key: "debitCreditType", options: ["DR", "CR"], label: "Debit/Credit Type" },
              ].map((filter) => (
                <Select
                  key={filter.key}
                  value={detailFilters[filter.key]}
                  onChange={(event) => setDetailFilters((current) => ({ ...current, [filter.key]: event.target.value }))}
                >
                  <option value="">{filter.label}</option>
                  {filter.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              ))}
            </CardContent>
          </Card>

          <DataTable
            columns={[
              { key: "staffNumber", header: "Staff No" },
              { key: "staffName", header: "Staff Name" },
              { key: "departmentCode", header: "Department Code" },
              { key: "costCentreCode", header: "Cost Centre Code" },
              { key: "breakdownType", header: "Breakdown Type" },
              { key: "description", header: "Description" },
              { key: "votCode", header: "VOT Code" },
              { key: "debitCreditType", header: "Debit/Credit" },
              { key: "amount", header: "Amount", render: (row) => formatCurrency(row.amount) },
            ]}
            data={filteredDetailRows}
            emptyMessage="Tiada breakdown detail untuk filter semasa."
          />
        </TabsContent>

        <TabsContent value="payslip" activeValue={activeTab} className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Payslip Draft</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Pilih pekerja untuk lihat slip gaji dalam satu jadual seperti format slip gaji bulanan.
                </p>
              </div>
              <Select
                className="w-full md:w-80"
                value={selectedPayslipRecord?.id || ""}
                onChange={(event) => setSelectedPayslipId(event.target.value)}
              >
                {records.map((record) => (
                  <option key={record.id} value={record.id}>
                    {record.staffNumber} - {record.staffName}
                  </option>
                ))}
              </Select>
            </CardHeader>
            <CardContent>
              {selectedPayslipRecord ? (
                <PayslipDraftTable record={selectedPayslipRecord} />
              ) : (
                <EmptyState
                  icon={FileJson}
                  title="Tiada payslip draft"
                  description="Tambah atau import salary breakdown untuk jana payslip draft."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ledger" activeValue={activeTab} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-slate-500">Total Debit</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(ledger.totalDebit)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-slate-500">Total Credit</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{formatCurrency(ledger.totalCredit)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-slate-500">Ledger Status</p>
                <div className="mt-2">
                  <StatusBadge status={ledger.status} />
                </div>
              </CardContent>
            </Card>
          </div>

          <DataTable
            columns={[
              { key: "costCentreCode", header: "Cost Centre Code" },
              { key: "votCode", header: "VOT Code" },
              { key: "description", header: "Description" },
              { key: "breakdownType", header: "Breakdown Type" },
              { key: "totalDebit", header: "Total Debit", render: (row) => formatCurrency(row.totalDebit) },
              { key: "totalCredit", header: "Total Credit", render: (row) => formatCurrency(row.totalCredit) },
              { key: "balance", header: "Balance", render: (row) => formatCurrency(row.balance) },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={ledger.rows}
            emptyMessage="Tiada lejer untuk dipaparkan."
          />
        </TabsContent>

        <TabsContent value="json" activeValue={activeTab} className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>JSON Preview</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => handleCopyJson(fullJson)}>
                  Copy JSON
                </Button>
                <Button variant="outline" onClick={handleDownloadJson}>
                  Download JSON
                </Button>
                <Button variant="outline" onClick={handleResetDemo}>
                  Reset JSON Demo Data
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea value={fullJson} readOnly rows={18} className="font-mono text-xs" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Import JSON</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={importJson}
                onChange={(event) => {
                  setImportJson(event.target.value);
                  setImportError("");
                }}
                rows={12}
                className="font-mono text-xs"
                placeholder={emptyImportJson}
              />
              {importError ? <p className="text-sm text-rose-600">{importError}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleImportJson}>Import JSON</Button>
                <Button variant="outline" onClick={() => setImportJson("")}>
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SalaryBreakdownFormDialog
        open={dialogState.open}
        onClose={() => setDialogState({ open: false, record: null })}
        initialValues={dialogState.record}
        onSubmit={handleSaveRecord}
      />

      {jsonPreviewRecord ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Preview JSON: {jsonPreviewRecord.staffNumber}</CardTitle>
            <Button variant="outline" onClick={() => setJsonPreviewRecord(null)}>
              Tutup Preview
            </Button>
          </CardHeader>
          <CardContent>
            <Textarea value={JSON.stringify(jsonPreviewRecord, null, 2)} readOnly rows={18} className="font-mono text-xs" />
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteRecord)}
        title="Delete Salary Breakdown"
        description={`Padam salary breakdown untuk ${deleteRecord?.staffName || ""}?`}
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteRecord(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function PayslipDraftTable({ record }) {
  const incomeItems = (record.monthlySalaryBreakdownList || []).filter((item) => item.breakdownType === "INCOME");
  const deductionItems = (record.monthlySalaryBreakdownList || []).filter((item) => item.breakdownType === "DEDUCT");
  const maxRows = Math.max(incomeItems.length, deductionItems.length, 1);
  const payslipRows = Array.from({ length: maxRows }, (_, index) => ({
    income: incomeItems[index],
    deduction: deductionItems[index],
  }));

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Table className="min-w-[860px] border-collapse text-[13px]">
        <TableBody>
          <TableRow className="bg-slate-900 hover:bg-slate-900">
            <TableCell colSpan={6} className="p-6 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-300">Payslip Draft</p>
              <h2 className="mt-2 text-2xl font-bold">MAJLIS BANDARAYA SUBANG JAYA</h2>
              <p className="mt-1 text-sm text-slate-200">Slip Gaji Bulanan | Tempoh Gaji: April 2026</p>
            </TableCell>
          </TableRow>

          <TableRow className="bg-slate-100 hover:bg-slate-100">
            <TableCell className="font-semibold text-slate-500">Nama</TableCell>
            <TableCell colSpan={2} className="font-semibold text-slate-900">{record.staffName}</TableCell>
            <TableCell className="font-semibold text-slate-500">No. Pekerja</TableCell>
            <TableCell colSpan={2} className="font-semibold text-slate-900">{record.staffNumber}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-slate-500">No. KP</TableCell>
            <TableCell colSpan={2}>{record.staffIdentificationNumber}</TableCell>
            <TableCell className="font-semibold text-slate-500">Jabatan</TableCell>
            <TableCell colSpan={2}>{record.departmentCode}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-slate-500">Bank</TableCell>
            <TableCell colSpan={2}>{record.bankCode}</TableCell>
            <TableCell className="font-semibold text-slate-500">No. Akaun</TableCell>
            <TableCell colSpan={2}>{record.accountNumber}</TableCell>
          </TableRow>

          <TableRow className="bg-slate-900 hover:bg-slate-900">
            <TableCell colSpan={3} className="py-3 text-center font-semibold uppercase tracking-wide text-white">
              Pendapatan
            </TableCell>
            <TableCell colSpan={3} className="py-3 text-center font-semibold uppercase tracking-wide text-white">
              Potongan
            </TableCell>
          </TableRow>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            <TableCell className="font-semibold text-slate-600">Kod</TableCell>
            <TableCell className="font-semibold text-slate-600">Butiran</TableCell>
            <TableCell className="text-right font-semibold text-slate-600">Amaun (RM)</TableCell>
            <TableCell className="font-semibold text-slate-600">Kod</TableCell>
            <TableCell className="font-semibold text-slate-600">Butiran</TableCell>
            <TableCell className="text-right font-semibold text-slate-600">Amaun (RM)</TableCell>
          </TableRow>

          {payslipRows.map((row, index) => (
            <TableRow key={`${row.income?.votCode || "income"}-${row.deduction?.votCode || "deduct"}-${index}`}>
              <TableCell>{row.income?.votCode || "-"}</TableCell>
              <TableCell>{row.income?.description || "-"}</TableCell>
              <TableCell className="text-right font-medium text-emerald-700">
                {row.income ? formatCurrency(row.income.amount) : "-"}
              </TableCell>
              <TableCell>{row.deduction?.votCode || "-"}</TableCell>
              <TableCell>{row.deduction?.description || "-"}</TableCell>
              <TableCell className="text-right font-medium text-rose-700">
                {row.deduction ? formatCurrency(row.deduction.amount) : "-"}
              </TableCell>
            </TableRow>
          ))}

          <TableRow className="bg-slate-50 hover:bg-slate-50">
            <TableCell colSpan={2} className="text-right font-bold text-slate-900">Jumlah Pendapatan</TableCell>
            <TableCell className="text-right font-bold text-emerald-700">{formatCurrency(record.subIncomeTotal)}</TableCell>
            <TableCell colSpan={2} className="text-right font-bold text-slate-900">Jumlah Potongan</TableCell>
            <TableCell className="text-right font-bold text-rose-700">{formatCurrency(record.subDeductTotal)}</TableCell>
          </TableRow>
          <TableRow className="bg-emerald-700 hover:bg-emerald-700">
            <TableCell colSpan={4} className="py-5 text-right text-base font-bold uppercase tracking-wide text-white">
              Gaji Bersih
            </TableCell>
            <TableCell colSpan={2} className="py-5 text-right text-2xl font-bold text-white">
              {formatCurrency(record.subNetTotal)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={3} className="h-24 align-bottom text-slate-500">
              Disediakan oleh
              <div className="mt-10 border-t border-slate-300 pt-2 text-xs">Unit Payroll</div>
            </TableCell>
            <TableCell colSpan={3} className="h-24 align-bottom text-slate-500">
              Disahkan oleh
              <div className="mt-10 border-t border-slate-300 pt-2 text-xs">Pegawai Pelulus</div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
