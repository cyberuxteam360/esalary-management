import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import payrollStorageService from "@/services/payrollStorageService";
import EmployeePayrollFormDialog from "@/components/payroll/EmployeePayrollFormDialog";
import EmployeeDetailDialog from "@/components/payroll/EmployeeDetailDialog";
import { formatCurrency, getUniqueValues } from "@/utils/payrollUtils";

function buildSelectOptions(values = []) {
  return values.map((value) => ({ label: value, value }));
}

function normalizeEmployee(record = {}) {
  return {
    id: record.id,
    staffIdentificationNumber: record.staffIdentificationNumber || record.icNo || "",
    staffName: record.staffName || record.name || "",
    staffNumber: record.staffNumber || record.employeeNo || "",
    tarafLantikan: record.tarafLantikan || record.appointmentType || "",
    epfNo: record.epfNo || record.epfNumber || "",
    hireDate: record.hireDate || record.appointmentDate || "",
    subDeductTotal: record.subDeductTotal ?? "0.00",
    subIncomeTotal: record.subIncomeTotal ?? "0.00",
    subNetTotal: record.subNetTotal ?? "0.00",
    accountNumber: record.accountNumber || record.bankAccountNo || "",
    bankCode: record.bankCode || "",
    jabatan: record.jabatan || record.department || "",
    status: record.status || "Aktif",
    statusGaji: record.statusGaji || record.status_gaji || (record.payrollStatus ?? "AKTIF"),
    jawatan: record.jawatan || record.position || "",
    gajiPokok: Number(record.gajiPokok ?? record.basicSalary ?? 0),
    potonganTetap: Array.isArray(record.potonganTetap) ? record.potonganTetap : [],
    pendapatanTetap: Array.isArray(record.pendapatanTetap) ? record.pendapatanTetap : [],
    sumbanganTetap: Array.isArray(record.sumbanganTetap)
      ? record.sumbanganTetap
      : Array.isArray(record.sumbangan_tetap)
        ? record.sumbangan_tetap
        : [],
  };
}

function stringifyItems(items = []) {
  return JSON.stringify(
    (items || []).map((item) => ({
      code: item.code || "",
      description: item.description || "",
      costCentreCode: item.costCentreCode || "",
      votCode: item.votCode || "",
      amount: Number(item.amount || 0),
    })),
  );
}

function addEmployeeChangeAudit(previousRecord, nextRecord) {
  const staffRef = `${nextRecord.staffNumber || "-"} - ${nextRecord.staffName || "-"}`;

  if (!previousRecord) {
    payrollStorageService.addAuditTrail(
      "CREATE_EMPLOYEE_PAYROLL",
      "payroll_employees",
      `Pekerja payroll ${staffRef} dicipta.`,
      "",
      nextRecord,
    );
    return;
  }

  if (previousRecord.status !== nextRecord.status) {
    payrollStorageService.addAuditTrail(
      "UPDATE_EMPLOYMENT_STATUS",
      "payroll_employees",
      `Status pekerja untuk ${staffRef} dikemaskini.`,
      previousRecord.status,
      nextRecord.status,
    );
  }

  if (previousRecord.statusGaji !== nextRecord.statusGaji) {
    payrollStorageService.addAuditTrail(
      "UPDATE_PAYROLL_STATUS",
      "payroll_employees",
      `Status gaji untuk ${staffRef} dikemaskini.`,
      previousRecord.statusGaji,
      nextRecord.statusGaji,
    );
  }

  if (Number(previousRecord.gajiPokok || 0) !== Number(nextRecord.gajiPokok || 0)) {
    payrollStorageService.addAuditTrail(
      "UPDATE_GAJI_POKOK",
      "payroll_employees",
      `Gaji pokok untuk ${staffRef} dikemaskini.`,
      previousRecord.gajiPokok,
      nextRecord.gajiPokok,
    );
  }

  [
    ["pendapatanTetap", "ADD_PENDAPATAN_TETAP", "Pendapatan tetap"],
    ["potonganTetap", "ADD_POTONGAN_TETAP", "Potongan tetap"],
    ["sumbanganTetap", "ADD_SUMBANGAN_TETAP", "Sumbangan tetap"],
  ].forEach(([key, action, label]) => {
    const previousItems = previousRecord[key] || [];
    const nextItems = nextRecord[key] || [];
    if (nextItems.length > previousItems.length || stringifyItems(previousItems) !== stringifyItems(nextItems)) {
      payrollStorageService.addAuditTrail(
        action,
        "payroll_employees",
        `${label} untuk ${staffRef} ditambah atau dikemaskini.`,
        previousItems,
        nextItems,
      );
    }
  });
}

function prepareEmployeePayload(values) {
  const normalized = normalizeEmployee(values);
  const totalPendapatanTetap = normalized.pendapatanTetap.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalPotonganTetap = normalized.potonganTetap.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const subIncomeTotal = totalPendapatanTetap;
  const subDeductTotal = totalPotonganTetap;
  const subNetTotal = subIncomeTotal - subDeductTotal;

  return {
    ...normalized,
    subIncomeTotal: Number(subIncomeTotal).toFixed(2),
    subDeductTotal: Number(subDeductTotal).toFixed(2),
    subNetTotal: Number(subNetTotal).toFixed(2),
    gajiPokok: Number(normalized.gajiPokok || 0),
    accountNumber: normalized.accountNumber,
    bankCode: normalized.bankCode,
    jabatan: normalized.jabatan,
    jawatan: normalized.jawatan,
    tarafLantikan: normalized.tarafLantikan,
    appointmentType: normalized.tarafLantikan,
    epfNo: normalized.epfNo,
    epfNumber: normalized.epfNo,
    hireDate: normalized.hireDate,
    appointmentDate: normalized.hireDate,
    status: normalized.status,
    statusGaji: normalized.statusGaji,
    status_gaji: normalized.statusGaji,
    potonganTetap: normalized.potonganTetap,
    pendapatanTetap: normalized.pendapatanTetap,
    sumbanganTetap: normalized.sumbanganTetap,
    sumbangan_tetap: normalized.sumbanganTetap,
    employeeNo: normalized.staffNumber,
    icNo: normalized.staffIdentificationNumber,
    name: normalized.staffName,
    department: normalized.jabatan,
    position: normalized.jawatan,
    bankAccountNo: normalized.accountNumber,
    basicSalary: Number(normalized.gajiPokok || 0),
    payrollStatus: normalized.statusGaji,
  };
}

const blankEmployee = {
  staffIdentificationNumber: "",
  staffName: "",
  staffNumber: "",
  tarafLantikan: "",
  epfNo: "",
  hireDate: "",
  accountNumber: "",
  bankCode: "",
  jabatan: "",
  status: "Aktif",
  statusGaji: "AKTIF",
  jawatan: "",
  gajiPokok: "",
  potonganTetap: [],
  pendapatanTetap: [],
  sumbanganTetap: [],
};

function toDialogValues(record) {
  const normalized = normalizeEmployee(record);
  return {
    ...normalized,
    gajiPokok: normalized.gajiPokok ? String(normalized.gajiPokok) : "",
    potonganTetap: normalized.potonganTetap,
    pendapatanTetap: normalized.pendapatanTetap,
    sumbanganTetap: normalized.sumbanganTetap,
  };
}

export default function EmployeesPage() {
  payrollStorageService.seedIfEmpty();

  const [search, setSearch] = useState("");
  const [jabatanFilter, setJabatanFilter] = useState("");
  const [statusGajiFilter, setStatusGajiFilter] = useState("");
  const [dialogState, setDialogState] = useState({ open: false, record: null });
  const [viewRecord, setViewRecord] = useState(null);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [version, setVersion] = useState(0);

  const records = payrollStorageService.getAll("payroll_employees").map(normalizeEmployee);
  const auditTrail = payrollStorageService.getAll("payroll_audit_trails");
  const integrationReferenceData = payrollStorageService.getIntegrationReferenceData();
  const bankRecords = payrollStorageService.getAll("payroll_banks").filter((item) => item.status === "Aktif");
  const salaryCodeRecords = payrollStorageService
    .getAll("payroll_salary_codes")
    .filter((item) => item.status === "Aktif");

  const optionSets = useMemo(() => {
    const jabatanOptions = buildSelectOptions(getUniqueValues(records, (item) => item.jabatan));
    const jawatanOptions = buildSelectOptions(getUniqueValues(records, (item) => item.jawatan));
    const bankOptions = bankRecords.map((item) => ({
      label: `${item.bankCode} - ${item.bankName}`,
      value: item.bankCode,
    }));
    const costCentreOptions = buildSelectOptions(getUniqueValues(salaryCodeRecords, (item) => item.costCenter));
    const votOptions = buildSelectOptions(
      Array.from(
        new Set(
          salaryCodeRecords.flatMap((item) => [item.votDebit, item.votCredit, item.accountCode]).filter(Boolean),
        ),
      ).sort((a, b) => String(a).localeCompare(String(b))),
    );
    const buildCodeOptions = (types, fallbackToAll = false) => {
      let matches = salaryCodeRecords.filter(
        (item) => types.includes(item.type) && String(item.category || "").toLowerCase() === "tetap",
      );
      if (!matches.length && fallbackToAll) {
        matches = salaryCodeRecords.filter((item) => String(item.category || "").toLowerCase() === "tetap");
      }
      return matches.map((item) => ({
        label: `${item.salaryCode} - ${item.salaryName}`,
        value: item.salaryCode,
        meta: {
          description: item.salaryName,
          costCentreCode: item.costCenter || "",
          accountCode:
            (item.debitCreditType || "DR") === "CR"
              ? item.accountCodeCredit || item.votCredit || item.accountCode || ""
              : item.accountCodeDebit || item.votDebit || item.accountCode || "",
          defaultAmount: Number(item.defaultAmount || 0),
          defaultPercentage: Number(item.defaultPercentage || 0),
          calculationType: item.calculationType || "Manual Entry",
          formula: item.formula || "",
          debitCreditType: item.debitCreditType || "DR",
        },
      }));
    };

    return {
      jabatanOptions,
      jawatanOptions,
      appointmentTypeOptions: integrationReferenceData.appointmentTypes || [],
      employeeStatusOptions: integrationReferenceData.employeeStatuses || [],
      bankOptions,
      costCentreOptions,
      votOptions,
      pendapatanCodeOptions: buildCodeOptions(["Pendapatan", "Bonus", "Tuntutan", "GCR"], true),
      potonganCodeOptions: buildCodeOptions(["Potongan"], true),
      sumbanganCodeOptions: buildCodeOptions(["Caruman Majikan"], true),
    };
  }, [bankRecords, integrationReferenceData.appointmentTypes, integrationReferenceData.employeeStatuses, records, salaryCodeRecords]);

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesKeyword =
        !keyword ||
        [record.staffName, record.staffNumber, record.staffIdentificationNumber]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      const matchesJabatan = !jabatanFilter || record.jabatan === jabatanFilter;
      const matchesStatusGaji = !statusGajiFilter || record.statusGaji === statusGajiFilter;
      return matchesKeyword && matchesJabatan && matchesStatusGaji;
    });
  }, [jabatanFilter, records, search, statusGajiFilter, version]);

  const handleSave = (payload) => {
    const preparedPayload = prepareEmployeePayload({
      ...payload,
      pendapatanTetap: payload.pendapatanTetap || [],
      potonganTetap: payload.potonganTetap || [],
      sumbanganTetap: payload.sumbanganTetap || [],
    });

    if (dialogState.record?.id) {
      payrollStorageService.update("payroll_employees", dialogState.record.id, preparedPayload);
      addEmployeeChangeAudit(dialogState.record, preparedPayload);
      toast.success("Maklumat pekerja berjaya dikemaskini.");
    } else {
      const createdRecord = payrollStorageService.create("payroll_employees", preparedPayload);
      addEmployeeChangeAudit(null, createdRecord);
      toast.success("Pekerja baharu berjaya ditambah.");
    }
    setVersion((current) => current + 1);
  };

  const handleDelete = () => {
    if (!deleteRecord) return;
    payrollStorageService.remove("payroll_employees", deleteRecord.id);
    toast.success("Rekod pekerja berjaya dipadam.");
    setDeleteRecord(null);
    setVersion((current) => current + 1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Penyelenggaraan", "Pekerja"]}
        title="Penyelenggaraan Pekerja"
        description="Urus maklumat pekerja yang berkaitan terus dengan penggajian, status gaji, akaun bank, gaji pokok, pendapatan tetap dan potongan tetap."
        actionLabel="Add New"
        actionIcon={Plus}
        onAction={() => setDialogState({ open: true, record: null })}
      />

      <SearchFilterBar
        title="Carian & Penapis Pekerja"
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => {
          setJabatanFilter("");
          setStatusGajiFilter("");
        }}
        filters={[
          { label: "Jabatan", type: "select", value: jabatanFilter, onChange: setJabatanFilter, options: getUniqueValues(records, (item) => item.jabatan) },
          { label: "Status Gaji", type: "select", value: statusGajiFilter, onChange: setStatusGajiFilter, options: ["AKTIF", "TIDAK AKTIF"] },
        ]}
        actions={<p className="text-sm text-slate-500">{filteredRecords.length} daripada {records.length} pekerja</p>}
      />

      {filteredRecords.length ? (
        <DataTable
          columns={[
            { key: "staffNumber", header: "Staff Number" },
            { key: "staffName", header: "Staff Name" },
            { key: "staffIdentificationNumber", header: "Staff Identification Number" },
            { key: "epfNo", header: "EPF No" },
            { key: "tarafLantikan", header: "Taraf Lantikan", render: (row) => row.tarafLantikan || "-" },
            { key: "jabatan", header: "Jabatan" },
            { key: "jawatan", header: "Jawatan" },
            { key: "hireDate", header: "Tarikh Pengambilan", render: (row) => row.hireDate || "-" },
            { key: "bankCode", header: "Bank Code" },
            { key: "gajiPokok", header: "Gaji Pokok", render: (row) => formatCurrency(row.gajiPokok) },
            { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            { key: "statusGaji", header: "Status Gaji", render: (row) => <StatusBadge status={row.statusGaji === "AKTIF" ? "Aktif" : "Tidak Aktif"} /> },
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
          emptyMessage="Tiada pekerja dijumpai."
        />
      ) : (
        <EmptyState
          icon={Users}
          title="Tiada rekod pekerja"
          description="Tambah pekerja baharu atau ubah semula carian dan penapis untuk melihat data pekerja berkaitan penggajian."
          actionLabel="Tambah Pekerja"
          onAction={() => setDialogState({ open: true, record: null })}
        />
      )}

      <EmployeePayrollFormDialog
        open={dialogState.open}
        onClose={() => setDialogState({ open: false, record: null })}
        title={dialogState.record ? "Edit Pekerja" : "Tambah Pekerja"}
        description="Simpan maklumat pekerja payroll bersama jadual pendapatan tetap, potongan tetap dan sumbangan tetap."
        initialValues={dialogState.record ? toDialogValues(dialogState.record) : blankEmployee}
        optionSets={optionSets}
        onSubmit={handleSave}
      />

      <EmployeeDetailDialog open={Boolean(viewRecord)} onClose={() => setViewRecord(null)} employee={viewRecord} auditTrail={auditTrail} />

      <ConfirmDialog
        open={Boolean(deleteRecord)}
        title="Delete Pekerja"
        description={`Adakah anda pasti untuk memadam pekerja ${deleteRecord?.staffName || ""}?`}
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteRecord(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
