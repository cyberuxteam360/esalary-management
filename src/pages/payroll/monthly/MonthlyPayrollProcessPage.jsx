import { Fragment, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Send, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import Stepper from "@/components/common/Stepper";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Field, Input, Select, Textarea } from "@/components/forms/FormParts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import payrollStorageService from "@/services/payrollStorageService";
import { calculateSalaryCodeAmount, formatCurrency, getUniqueValues } from "@/utils/payrollUtils";

const monthOptions = [
  { value: "1", label: "Januari" },
  { value: "2", label: "Februari" },
  { value: "3", label: "Mac" },
  { value: "4", label: "April" },
  { value: "5", label: "Mei" },
  { value: "6", label: "Jun" },
  { value: "7", label: "Julai" },
  { value: "8", label: "Ogos" },
  { value: "9", label: "September" },
  { value: "10", label: "Oktober" },
  { value: "11", label: "November" },
  { value: "12", label: "Disember" },
];

const steps = ["Pilih Bulan & Pekerja", "Jana Gaji", "Semakan Ringkasan", "Simpan / Approval"];

const blankAdditionalItem = {
  employeeScope: "ALL",
  employeeId: "",
  type: "INCOME",
  code: "",
  description: "",
  costCentreCode: "",
  votCode: "",
  amount: "",
};

function normalizeEmployee(record = {}) {
  return {
    id: record.id,
    staffIdentificationNumber: record.staffIdentificationNumber || record.icNo || "",
    staffName: record.staffName || record.name || "",
    staffNumber: record.staffNumber || record.employeeNo || "",
    tarafLantikan: record.tarafLantikan || record.appointmentType || "",
    accountNumber: record.accountNumber || record.bankAccountNo || "",
    bankCode: record.bankCode || "",
    jabatan: record.jabatan || record.department || "",
    status: record.status || "Aktif",
    statusGaji: record.statusGaji || record.status_gaji || record.payrollStatus || "AKTIF",
    jawatan: record.jawatan || record.position || "",
    paymentMethod: record.paymentMethod || (record.accountNumber || record.bankAccountNo ? "EFT" : "Tunai"),
    gajiPokok: Number(record.gajiPokok ?? record.basicSalary ?? 0),
    pendapatanTetap: Array.isArray(record.pendapatanTetap) ? record.pendapatanTetap : [],
    potonganTetap: Array.isArray(record.potonganTetap) ? record.potonganTetap : [],
    sumbanganTetap: Array.isArray(record.sumbanganTetap)
      ? record.sumbanganTetap
      : Array.isArray(record.sumbangan_tetap)
        ? record.sumbangan_tetap
        : [],
  };
}

function toMoney(value) {
  return Number(Number(value || 0).toFixed(2));
}

function mapSalaryCodeType(type) {
  if (type === "Potongan") return "DEDUCT";
  if (type === "Caruman Majikan") return "EMPLOYER_CONTRIBUTION";
  return "INCOME";
}

function toPayrollItem(item, fallbackType) {
  return {
    code: item.code || "",
    description: typeof item.description === "string" ? item.description : "-",
    amount: toMoney(item.amount),
    breakdownType: fallbackType,
    costCentreCode: item.costCentreCode || "-",
    debitCreditType: fallbackType === "DEDUCT" ? "CR" : "DR",
    votCode: item.votCode || "-",
  };
}

function buildGeneratedPayroll(employees, additionalItems) {
  return employees.map((employee) => {
    const baseIncome = [
      {
        code: "001",
        description: "GAJI POKOK",
        amount: employee.gajiPokok,
        breakdownType: "INCOME",
        costCentreCode: employee.costCenter || employee.defaultCostCentre || "-",
        debitCreditType: "DR",
        votCode: employee.defaultVot || "B11101",
      },
      ...(employee.pendapatanTetap || []).map((item) => toPayrollItem(item, "INCOME")),
    ];
    const baseDeduction = (employee.potonganTetap || []).map((item) => toPayrollItem(item, "DEDUCT"));
    const baseContribution = (employee.sumbanganTetap || []).map((item) => toPayrollItem(item, "EMPLOYER_CONTRIBUTION"));
    const employeeExtras = additionalItems
      .filter((item) => item.employeeScope === "ALL" || item.employeeId === employee.id)
      .map((item) => toPayrollItem(item, item.type));

    const monthlySalaryBreakdownList = [...baseIncome, ...baseDeduction, ...baseContribution, ...employeeExtras];
    const subIncomeTotal = monthlySalaryBreakdownList
      .filter((item) => item.breakdownType === "INCOME")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const subDeductTotal = monthlySalaryBreakdownList
      .filter((item) => item.breakdownType === "DEDUCT")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const employerContributionTotal = monthlySalaryBreakdownList
      .filter((item) => item.breakdownType === "EMPLOYER_CONTRIBUTION")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      id: `SBD-${employee.staffNumber}`,
      staffIdentificationNumber: employee.staffIdentificationNumber,
      staffName: employee.staffName,
      staffNumber: employee.staffNumber,
      accountNumber: employee.accountNumber,
      bankCode: employee.bankCode,
      departmentCode: employee.jabatan,
      jawatan: employee.jawatan,
      status: employee.status,
      tarafLantikan: employee.tarafLantikan,
      paymentMethod: employee.paymentMethod,
      subIncomeTotal: toMoney(subIncomeTotal),
      subDeductTotal: toMoney(subDeductTotal),
      subNetTotal: toMoney(subIncomeTotal - subDeductTotal),
      employerContributionTotal: toMoney(employerContributionTotal),
      monthlySalaryBreakdownList,
    };
  });
}

function sum(records, key) {
  return records.reduce((total, record) => total + Number(record[key] || 0), 0);
}

function getBatchStatusLabel(status) {
  if (status === "Draft") return "DRAF";
  if (status === "Pending Verification") return "JANA KE PENGESAHAN";
  if (["Approved", "Verified", "Completed"].includes(status)) return "SAH";
  if (status === "Rejected") return "DITOLAK";
  return status || "-";
}

function canEditBatch(batch) {
  return batch?.status === "Draft";
}

function formatGeneratedTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString("ms-MY", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getDisplayBatchNo(batch) {
  return batch.noBatch || batch.batchNo || "-";
}

function getOvertimeDescription(item) {
  if (typeof item.description === "string" && item.description.trim()) return item.description;
  if (Array.isArray(item.lineItems)) {
    return item.lineItems
      .map((lineItem) => lineItem.description || lineItem.lineItem)
      .filter(Boolean)
      .join(", ") || "ELAUN LEBIH MASA";
  }
  return "ELAUN LEBIH MASA";
}

function getBreakdownItems(record, type) {
  return (record?.monthlySalaryBreakdownList || []).filter((item) => item.breakdownType === type);
}

function getBasicSalary(record) {
  return getBreakdownItems(record, "INCOME").find((item) => item.code === "001" || item.description === "GAJI POKOK")?.amount || 0;
}

function formatPayloadAmount(value) {
  return Number(value || 0).toFixed(2);
}

function buildVerificationJson(records = []) {
  return records.map((record) => {
    const payableDebitCredit = (record.monthlySalaryBreakdownList || []).find((item) => item.breakdownType === "INCOME")?.debitCreditType === "CR" ? "DR" : "CR";
    const payableCostCentre = (record.monthlySalaryBreakdownList || []).find((item) => item.costCentreCode && item.costCentreCode !== "-")?.costCentreCode || record.departmentCode || "-";

    return {
      staffIdentificationNumber: record.staffIdentificationNumber,
      staffName: record.staffName,
      staffNumber: record.staffNumber,
      subDeductTotal: Number(record.subDeductTotal || 0),
      subIncomeTotal: formatPayloadAmount(record.subIncomeTotal),
      subNetTotal: formatPayloadAmount(record.subNetTotal),
      accountNumber: record.accountNumber,
      bankCode: record.bankCode,
      departmentCode: record.departmentCode,
      monthlySalaryBreakdownList: [
        ...(record.monthlySalaryBreakdownList || [])
          .filter((item) => ["INCOME", "DEDUCT"].includes(item.breakdownType))
          .map((item) => ({
            amount: formatPayloadAmount(item.amount),
            breakdownType: item.breakdownType,
            costCentreCode: item.costCentreCode,
            debitCreditType: item.debitCreditType,
            description: item.description,
            votCode: item.votCode,
          })),
        {
          amount: formatPayloadAmount(record.subNetTotal),
          breakdownType: "PAYABLE",
          costCentreCode: payableCostCentre,
          debitCreditType: payableDebitCredit,
          description: "Net",
          votCode: "L13101",
        },
      ],
    };
  });
}

function buildLedgerRowsFromPayload(payload = []) {
  const grouped = {};
  payload.forEach((record) => {
    (record.monthlySalaryBreakdownList || []).forEach((item) => {
      const key = [item.costCentreCode, item.votCode, item.debitCreditType, item.description].join("|");
      grouped[key] = grouped[key] || {
        id: key,
        costCentreCode: item.costCentreCode,
        votCode: item.votCode,
        description: item.description,
        debit: 0,
        credit: 0,
      };
      if (item.debitCreditType === "DR") grouped[key].debit += Number(item.amount || 0);
      if (item.debitCreditType === "CR") grouped[key].credit += Number(item.amount || 0);
    });
  });

  return Object.values(grouped).map((row) => ({
    ...row,
    debit: toMoney(row.debit),
    credit: toMoney(row.credit),
    balance: toMoney(row.debit - row.credit),
  }));
}

function buildAgencyRows(records = []) {
  const agencyMap = {
    L16501: { code: "0001961", name: "KUMPULAN WANG SIMPANAN PEKERJA" },
    L16401: { code: "0001962", name: "SOCSO / PERKESO" },
    L16601: { code: "0001963", name: "LEMBAGA HASIL DALAM NEGERI" },
    L17001: { code: "0001967", name: "PERBADANAN TABUNG PENDIDIKAN" },
    L18001: { code: "0001974", name: "PINJAMAN" },
  };
  const grouped = {};

  records.forEach((record) => {
    (record.monthlySalaryBreakdownList || [])
      .filter((item) => item.breakdownType === "DEDUCT" || item.breakdownType === "EMPLOYER_CONTRIBUTION")
      .forEach((item) => {
        const agency = agencyMap[item.votCode] || { code: item.votCode || "LAIN", name: item.description || "Agensi Lain" };
        grouped[agency.code] = grouped[agency.code] || {
          id: agency.code,
          agencyCode: agency.code,
          agencyName: agency.name,
          paymentMethod: "EFT",
          employeeCount: 0,
          deductionAmount: 0,
          totalAmount: 0,
        };
        grouped[agency.code].employeeCount += 1;
        if (item.breakdownType === "DEDUCT") grouped[agency.code].deductionAmount += Number(item.amount || 0);
        grouped[agency.code].totalAmount += Number(item.amount || 0);
      });
  });

  return Object.values(grouped).map((row) => ({
    ...row,
    deductionAmount: toMoney(row.deductionAmount),
    totalAmount: toMoney(row.totalAmount),
  }));
}

function buildSalaryCodeRows(records = []) {
  return records.flatMap((record) =>
    (record.monthlySalaryBreakdownList || [])
      .filter((item) => item.breakdownType !== "PAYABLE")
      .map((item, index) => ({
        id: `${record.staffNumber}-${item.code || item.votCode}-${index}`,
        staffName: record.staffName,
        staffNumber: record.staffNumber,
        staffIdentificationNumber: record.staffIdentificationNumber,
        code: item.code || "-",
        description: item.description,
        costCentreCode: item.costCentreCode,
        vot: `${item.debitCreditType || "-"} - ${item.votCode || "-"}`,
        type: item.breakdownType,
        amount: Number(item.amount || 0),
      })),
  );
}

function buildAgencyLedgerRows(records = []) {
  return records.flatMap((record) =>
    (record.monthlySalaryBreakdownList || [])
      .filter((item) => Number(item.processingFeeAmount || 0) > 0)
      .map((item, index) => ({
        id: `${record.staffNumber}-${item.votCode}-fee-${index}`,
        description: `Fee proses ${item.description}`,
        votCode: item.votCode,
        debit: Number(item.processingFeeAmount || 0),
        credit: 0,
      })),
  );
}

function BreakdownSection({ title, items, emptyMessage }) {
  return (
    <div className="rounded-xl border border-slate-200">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <p className="font-semibold text-slate-900">{title}</p>
      </div>
      <div className="divide-y divide-slate-100">
        {items.length ? (
          items.map((item, index) => (
            <div key={`${title}-${item.code || item.description}-${index}`} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {item.code ? `${item.code} ` : ""}
                  {item.description}
                </p>
                <p className="text-xs text-slate-500">{item.costCentreCode} / {item.votCode}</p>
              </div>
              <p className="font-semibold text-slate-900">{formatCurrency(item.amount)}</p>
            </div>
          ))
        ) : (
          <p className="px-4 py-5 text-sm text-slate-500">{emptyMessage}</p>
        )}
      </div>
    </div>
  );
}

function PayrollEmployeePayslipModal({ record, onClose }) {
  const incomeItems = getBreakdownItems(record, "INCOME");
  const deductionItems = getBreakdownItems(record, "DEDUCT");
  const contributionItems = getBreakdownItems(record, "EMPLOYER_CONTRIBUTION");
  const payslipSections = [
    { key: "income", title: "Pendapatan", items: incomeItems, totalLabel: "Jumlah Pendapatan", totalAmount: record.subIncomeTotal },
    { key: "deduction", title: "Potongan", items: deductionItems, totalLabel: "Jumlah Potongan", totalAmount: record.subDeductTotal },
    { key: "contribution", title: "Sumbangan", items: contributionItems, totalLabel: "Jumlah Sumbangan", totalAmount: record.employerContributionTotal },
  ];

  return (
    <Dialog open={Boolean(record)}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Payslip Pekerja</DialogTitle>
          <DialogDescription>{record.staffNumber} - {record.staffName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="bg-slate-900 px-5 py-5 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-300">Payslip Draft</p>
              <h2 className="mt-2 text-xl font-bold">MAJLIS BANDARAYA SUBANG JAYA</h2>
              <p className="mt-1 text-sm text-slate-200">Slip Gaji Bulanan | Tempoh Gaji: April 2026</p>
            </div>

            <div className="grid gap-px bg-slate-200 text-sm md:grid-cols-4">
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">Nama</div>
              <div className="bg-white p-3 font-semibold text-slate-900">{record.staffName}</div>
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">No. Pekerja</div>
              <div className="bg-white p-3 font-semibold text-slate-900">{record.staffNumber}</div>
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">No. KP</div>
              <div className="bg-white p-3">{record.staffIdentificationNumber || "-"}</div>
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">Jabatan</div>
              <div className="bg-white p-3">{record.departmentCode || "-"}</div>
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">Bank</div>
              <div className="bg-white p-3">{record.bankCode || "-"}</div>
              <div className="bg-slate-50 p-3 font-semibold text-slate-500">No. Akaun</div>
              <div className="bg-white p-3">{record.accountNumber || "-"}</div>
            </div>

            <div className="overflow-hidden rounded-b-xl">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="px-4 py-3">Kod</th>
                    <th className="px-4 py-3">Keterangan</th>
                    <th className="px-4 py-3">Pusat Kos</th>
                    <th className="px-4 py-3">Kod Akaun</th>
                    <th className="px-4 py-3 text-right">Amaun (RM)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payslipSections.map((section) => (
                    <Fragment key={section.key}>
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="px-4 py-3 font-semibold text-slate-900">{section.title}</td>
                      </tr>
                      {section.items.length ? (
                        section.items.map((item, index) => (
                          <tr key={`${section.key}-${item.code || item.votCode || "item"}-${index}`}>
                            <td className="px-4 py-3">{item.code || "-"}</td>
                            <td className="px-4 py-3">{item.description || "-"}</td>
                            <td className="px-4 py-3">{item.costCentreCode || "-"}</td>
                            <td className="px-4 py-3">{item.votCode || "-"}</td>
                            <td className="px-4 py-3 text-right font-medium text-slate-900">{formatCurrency(item.amount || 0)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-4 py-5 text-sm text-slate-500">Tiada rekod {section.title.toLowerCase()}.</td>
                          <td className="px-4 py-5 text-right font-medium text-slate-900">{formatCurrency(0)}</td>
                        </tr>
                      )}
                      <tr className="bg-slate-50">
                        <td colSpan={4} className="px-4 py-3 text-right font-semibold text-slate-900">{section.totalLabel}:</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(section.totalAmount)}</td>
                      </tr>
                    </Fragment>
                  ))}
                  <tr className="bg-slate-900 text-white">
                    <td colSpan={4} className="px-4 py-4 text-right font-bold">Gaji Kasar:</td>
                    <td className="px-4 py-4 text-right font-bold">{formatCurrency(record.subIncomeTotal)}</td>
                  </tr>
                  <tr className="bg-slate-900 text-white">
                    <td colSpan={4} className="px-4 py-4 text-right font-bold">Gaji Bersih:</td>
                    <td className="px-4 py-4 text-right font-bold">{formatCurrency(record.subNetTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose onClick={onClose}>Tutup</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PayrollSummaryModal({ records, onClose }) {
  const [activeTab, setActiveTab] = useState("employees");
  const [codeSearch, setCodeSearch] = useState("");
  const verificationJson = buildVerificationJson(records);
  const ledgerRows = buildLedgerRowsFromPayload(verificationJson);
  const agencyRows = buildAgencyRows(records);
  const agencyLedgerRows = buildAgencyLedgerRows(records);
  const salaryCodeRows = buildSalaryCodeRows(records).filter((row) => {
    const keyword = codeSearch.trim().toLowerCase();
    if (!keyword) return true;
    return [row.staffName, row.staffNumber, row.staffIdentificationNumber, row.code, row.description, row.costCentreCode, row.vot, row.type]
      .join(" ")
      .toLowerCase()
      .includes(keyword);
  });

  return (
    <Dialog open>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle>Semakan Ringkasan Payroll</DialogTitle>
          <DialogDescription>Semak maklumat lejer, bayaran agensi dan JSON sebelum hantar ke pengesahan.</DialogDescription>
        </DialogHeader>

        <div className="p-6">
          <Tabs value={activeTab}>
            <TabsList>
              <TabsTrigger value="employees" activeValue={activeTab} onSelect={setActiveTab}>Pekerja</TabsTrigger>
              <TabsTrigger value="salary-codes" activeValue={activeTab} onSelect={setActiveTab}>Kod Gaji</TabsTrigger>
              <TabsTrigger value="agencies" activeValue={activeTab} onSelect={setActiveTab}>Agensi</TabsTrigger>
              <TabsTrigger value="ledger" activeValue={activeTab} onSelect={setActiveTab}>Lejer</TabsTrigger>
              <TabsTrigger value="agency-ledger" activeValue={activeTab} onSelect={setActiveTab}>Lejer Agensi</TabsTrigger>
              <TabsTrigger value="json" activeValue={activeTab} onSelect={setActiveTab}>JSON</TabsTrigger>
            </TabsList>

            <TabsContent value="employees" activeValue={activeTab}>
              <Card className="shadow-none">
                <CardHeader>
                  <CardTitle>Senarai Pekerja</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <DataTable
                    columns={[
                      { key: "bil", header: "Bil", render: (_row, index) => index + 1 },
                      { key: "staffName", header: "Nama" },
                      { key: "staffNumber", header: "No Pekerja" },
                      { key: "staffIdentificationNumber", header: "No Kad Pengenalan" },
                      { key: "jawatan", header: "Jawatan", render: (row) => row.jawatan || "-" },
                      { key: "tarafLantikan", header: "Status (Tetap / Kontrak)", render: (row) => row.tarafLantikan || row.status || "-" },
                      { key: "paymentMethod", header: "Kaedah Bayaran", render: (row) => row.paymentMethod || "EFT" },
                      { key: "accountNumber", header: "No Akaun" },
                      { key: "bankCode", header: "Kod Bank" },
                      { key: "subNetTotal", header: "Gaji Bersih", render: (row) => formatCurrency(row.subNetTotal) },
                    ]}
                    data={records}
                    emptyMessage="Tiada pekerja untuk semakan."
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="salary-codes" activeValue={activeTab}>
            <Card className="shadow-none">
            <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Senarai By Kod Gaji</CardTitle>
                <p className="mt-1 text-sm text-slate-500">Cari rekod mengikut nama, no pekerja, kod, keterangan, pusat kos atau VOT.</p>
              </div>
              <Input className="w-full md:w-80" value={codeSearch} onChange={(event) => setCodeSearch(event.target.value)} placeholder="Cari kod gaji..." />
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={[
                  { key: "bil", header: "Bil", render: (_row, index) => index + 1 },
                  { key: "staffName", header: "Nama" },
                  { key: "staffNumber", header: "No Pekerja" },
                  { key: "staffIdentificationNumber", header: "No Kad Pengenalan" },
                  { key: "code", header: "Kod" },
                  { key: "description", header: "Keterangan" },
                  { key: "costCentreCode", header: "Pusat Kos" },
                  { key: "vot", header: "Vot" },
                  { key: "type", header: "Jenis" },
                  { key: "amount", header: "Amaun (RM)", render: (row) => formatCurrency(row.amount) },
                ]}
                data={salaryCodeRows}
                emptyMessage="Tiada rekod kod gaji."
              />
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="agencies" activeValue={activeTab}>
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Maklumat Agensi</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={[
                  { key: "bil", header: "Bil", render: (_row, index) => index + 1 },
                  { key: "agencyCode", header: "Kod Agensi" },
                  { key: "agencyName", header: "Nama Agensi" },
                  { key: "paymentMethod", header: "Kaedah Bayaran" },
                  { key: "totalAmount", header: "Jumlah Keseluruhan (RM)", render: (row) => formatCurrency(row.totalAmount) },
                  { key: "deductionAmount", header: "Potongan (RM)", render: (row) => (row.deductionAmount ? formatCurrency(row.deductionAmount) : "-") },
                  { key: "totalPayment", header: "Jumlah Bayaran (RM)", render: (row) => formatCurrency(row.totalAmount) },
                ]}
                data={agencyRows}
                emptyMessage="Tiada maklumat agensi untuk dibayar."
              />
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="ledger" activeValue={activeTab}>
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Maklumat Lejer</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={[
                  { key: "bil", header: "Bil", render: (_row, index) => index + 1 },
                  { key: "description", header: "Keterangan" },
                  { key: "votCode", header: "Vot" },
                  { key: "debit", header: "Debit (RM)", render: (row) => (row.debit ? formatCurrency(row.debit) : "") },
                  { key: "credit", header: "Kredit (RM)", render: (row) => (row.credit ? formatCurrency(row.credit) : "") },
                ]}
                data={ledgerRows}
                emptyMessage="Tiada maklumat lejer."
              />
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="agency-ledger" activeValue={activeTab}>
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Lejer Agensi / Fee Proses</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={[
                  { key: "bil", header: "Bil", render: (_row, index) => index + 1 },
                  { key: "description", header: "Keterangan" },
                  { key: "votCode", header: "Vot" },
                  { key: "debit", header: "Debit (RM)", render: (row) => (row.debit ? formatCurrency(row.debit) : "") },
                  { key: "credit", header: "Kredit (RM)", render: (row) => (row.credit ? formatCurrency(row.credit) : "") },
                ]}
                data={agencyLedgerRows}
                emptyMessage="Tiada lejer agensi atau fee proses direkodkan."
              />
            </CardContent>
          </Card>
            </TabsContent>

            <TabsContent value="json" activeValue={activeTab}>
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>JSON Untuk Dihantar Ke Pengesahan</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea value={JSON.stringify(verificationJson, null, 2)} readOnly rows={18} className="font-mono text-xs" />
            </CardContent>
          </Card>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <DialogClose onClick={onClose}>Tutup</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function MonthlyPayrollProcessPage() {
  payrollStorageService.seedIfEmpty();

  const [activeStep, setActiveStep] = useState(0);
  const [showPayrollForm, setShowPayrollForm] = useState(false);
  const [batchViewFilter, setBatchViewFilter] = useState("ALL");
  const [viewBatch, setViewBatch] = useState(null);
  const [selectedPayrollRecord, setSelectedPayrollRecord] = useState(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [payrollProcessStage, setPayrollProcessStage] = useState("idle");
  const [version, setVersion] = useState(0);
  const [setup, setSetup] = useState({
    month: "4",
    year: "2026",
    selectionMode: "ALL",
    category: "",
    tarafLantikan: "",
    selectedEmployeeIds: [],
    description: "",
  });
  const [additionalItems, setAdditionalItems] = useState([]);
  const [savedBatch, setSavedBatch] = useState(null);
  const [showOtPicker, setShowOtPicker] = useState(false);
  const [selectedOtIds, setSelectedOtIds] = useState([]);
  const [employeePickerSearch, setEmployeePickerSearch] = useState("");
  const [payrollResultSearch, setPayrollResultSearch] = useState("");

  const employees = payrollStorageService.getAll("payroll_employees").map(normalizeEmployee);
  const activeSalaryEmployees = employees.filter((employee) => String(employee.statusGaji || "").toUpperCase() === "AKTIF");
  const salaryCodes = payrollStorageService.getAll("payroll_salary_codes").filter((item) => item.status === "Aktif");
  const overtimeApplications = payrollStorageService.getAll("payroll_ot_applications");
  const batches = payrollStorageService.getAll("payroll_batches");
  const monthlyBatches = batches.filter((batch) => batch.batchType === "MONTHLY_SALARY");
  const filteredBatchRows = monthlyBatches.filter((batch) => {
    if (batchViewFilter === "DRAFT") return batch.status === "Draft";
    if (batchViewFilter === "NON_DRAFT") return batch.status !== "Draft";
    return true;
  });

  const categoryOptions = getUniqueValues(activeSalaryEmployees, (employee) => employee.jabatan);
  const appointmentOptions = getUniqueValues(activeSalaryEmployees, (employee) => employee.tarafLantikan);
  const filteredEmployeePickerRows = useMemo(() => {
    const searchText = employeePickerSearch.trim().toLowerCase();
    if (!searchText) return activeSalaryEmployees;

    return activeSalaryEmployees.filter((employee) =>
      [
        employee.staffNumber,
        employee.staffName,
        employee.jabatan,
        employee.jawatan,
        employee.tarafLantikan,
        employee.accountNumber,
        employee.bankCode,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(searchText)),
    );
  }, [activeSalaryEmployees, employeePickerSearch]);

  const eligibleEmployees = useMemo(() => {
    if (setup.selectionMode === "CATEGORY") {
      return activeSalaryEmployees.filter((employee) => !setup.category || employee.jabatan === setup.category);
    }
    if (setup.selectionMode === "APPOINTMENT") {
      return activeSalaryEmployees.filter((employee) => !setup.tarafLantikan || employee.tarafLantikan === setup.tarafLantikan);
    }
    if (setup.selectionMode === "CUSTOM") {
      return activeSalaryEmployees.filter((employee) => setup.selectedEmployeeIds.includes(employee.id));
    }
    return activeSalaryEmployees;
  }, [activeSalaryEmployees, setup]);

  const calculatedPayroll = useMemo(
    () => buildGeneratedPayroll(eligibleEmployees, additionalItems.filter((item) => Number(item.amount || 0) > 0)),
    [eligibleEmployees, additionalItems],
  );
  const generatedPayroll = payrollProcessStage === "generated" ? calculatedPayroll : [];
  const selectedEmployeeRows = payrollProcessStage === "fetched"
    ? eligibleEmployees.map((employee) => ({
        id: employee.id,
        staffNumber: employee.staffNumber,
        staffName: employee.staffName,
        departmentCode: employee.jabatan || "-",
      }))
    : [];
  const payrollTableRows = payrollProcessStage === "fetched" ? selectedEmployeeRows : generatedPayroll;
  const filteredPayrollTableRows = useMemo(() => {
    const searchText = payrollResultSearch.trim().toLowerCase();
    if (!searchText) return payrollTableRows;

    return payrollTableRows.filter((row) =>
      [
        row.staffNumber,
        row.staffName,
        row.departmentCode,
        row.jawatan,
        row.tarafLantikan,
        row.bankCode,
        row.accountNumber,
        row.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(searchText)),
    );
  }, [payrollResultSearch, payrollTableRows]);

  const summary = {
    employeeCount: generatedPayroll.length,
    gross: toMoney(sum(generatedPayroll, "subIncomeTotal")),
    deduction: toMoney(sum(generatedPayroll, "subDeductTotal")),
    contribution: toMoney(sum(generatedPayroll, "employerContributionTotal")),
    net: toMoney(sum(generatedPayroll, "subNetTotal")),
  };
  const monthLabel = monthOptions.find((item) => item.value === setup.month)?.label || setup.month;
  const nextBatchPreview = useMemo(() => {
    const batchSequence = monthlyBatches.length + 1;
    const batchSequenceText = String(batchSequence).padStart(3, "0");
    const payReferenceText = String(60 + batchSequence).padStart(3, "0");
    return `B${setup.year}${String(setup.month).padStart(2, "0")}${batchSequenceText} - PAY/${setup.year}/${payReferenceText}`;
  }, [monthlyBatches.length, setup.month, setup.year]);

  const eligibleEmployeeRefs = useMemo(
    () => new Set(eligibleEmployees.flatMap((employee) => [employee.id, employee.staffNumber]).filter(Boolean)),
    [eligibleEmployees],
  );
  const batchedOtIds = useMemo(() => {
    const ids = new Set();
    monthlyBatches.forEach((batch) => {
      (batch.additionalItems || []).forEach((item) => {
        if (item.sourceOtId && (!savedBatch || batch.id !== savedBatch.id)) {
          ids.add(item.sourceOtId);
        }
      });
    });
    return ids;
  }, [monthlyBatches, savedBatch]);
  const availableOvertimeApplications = useMemo(() => {
    const existingOtIds = new Set(additionalItems.map((item) => item.sourceOtId).filter(Boolean));
    return overtimeApplications.filter(
      (item) =>
        item.status === "Approved" &&
        Number(item.month) === Number(setup.month) &&
        Number(item.year) === Number(setup.year) &&
        (eligibleEmployeeRefs.has(item.employeeId) || eligibleEmployeeRefs.has(item.staffNumber)) &&
        !existingOtIds.has(item.id || item.applicationNo) &&
        !existingOtIds.has(item.applicationNo) &&
        !batchedOtIds.has(item.id || item.applicationNo) &&
        !batchedOtIds.has(item.applicationNo),
    );
  }, [additionalItems, batchedOtIds, eligibleEmployeeRefs, overtimeApplications, setup.month, setup.year]);

  const updateSetup = (name, value) => {
    setSetup((current) => ({ ...current, [name]: value }));
    setSavedBatch(null);
    if (name !== "description") {
      setPayrollProcessStage("idle");
      setSelectedPayrollRecord(null);
    }
  };

  const toggleEmployee = (employeeId) => {
    setSetup((current) => ({
      ...current,
      selectedEmployeeIds: current.selectedEmployeeIds.includes(employeeId)
        ? current.selectedEmployeeIds.filter((id) => id !== employeeId)
        : [...current.selectedEmployeeIds, employeeId],
    }));
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const selectEmployeePickerRows = () => {
    setSetup((current) => ({
      ...current,
      selectedEmployeeIds: Array.from(new Set([
        ...current.selectedEmployeeIds,
        ...filteredEmployeePickerRows.map((employee) => employee.id),
      ])),
    }));
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const clearEmployeeSelection = () => {
    updateSetup("selectedEmployeeIds", []);
  };

  const toggleGeneratedEmployee = (staffNumber) => {
    const employee = activeSalaryEmployees.find((item) => item.staffNumber === staffNumber);
    if (!employee) return;

    setSetup((current) => {
      const currentIds = current.selectionMode === "CUSTOM"
        ? current.selectedEmployeeIds
        : eligibleEmployees.map((item) => item.id);
      const nextIds = currentIds.includes(employee.id)
        ? currentIds.filter((id) => id !== employee.id)
        : [...currentIds, employee.id];

      return {
        ...current,
        selectionMode: "CUSTOM",
        selectedEmployeeIds: nextIds,
      };
    });
    setSelectedPayrollRecord(null);
  };

  const addAdditionalItem = () => {
    setAdditionalItems((current) => [...current, { ...blankAdditionalItem, id: payrollStorageService.generateId("ADD") }]);
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const updateAdditionalItem = (id, field, value) => {
    setAdditionalItems((current) => current.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const applyAdditionalSalaryCode = (id, salaryCodeValue) => {
    const salaryCode = salaryCodes.find((item) => item.salaryCode === salaryCodeValue);
    setAdditionalItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        if (!salaryCode) return { ...item, code: salaryCodeValue };

        const targetEmployee = item.employeeId
          ? eligibleEmployees.find((employee) => employee.id === item.employeeId)
          : eligibleEmployees[0];
        const amount = calculateSalaryCodeAmount(salaryCode, { basicSalary: targetEmployee?.gajiPokok || 0 });

        return {
          ...item,
          code: salaryCode.salaryCode,
          type: mapSalaryCodeType(salaryCode.type),
          description: salaryCode.salaryName,
          costCentreCode: salaryCode.costCenter,
          votCode: salaryCode.accountCode || salaryCode.votDebit || salaryCode.votCredit,
          amount: String(amount),
        };
      }),
    );
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const removeAdditionalItem = (id) => {
    setAdditionalItems((current) => current.filter((item) => item.id !== id));
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
  };

  const buildAdditionalItemFromOvertime = (item) => {
    const findEligibleEmployee = (item) =>
      eligibleEmployees.find((employee) => employee.id === item.employeeId || employee.staffNumber === item.staffNumber);
    const employee = findEligibleEmployee(item);

    return {
      ...blankAdditionalItem,
      id: payrollStorageService.generateId("OTADD"),
      sourceOtId: item.id || item.applicationNo,
      employeeScope: "EMPLOYEE",
      employeeId: item.employeeId || employee?.id || "",
      type: "INCOME",
      code: item.salaryCode || "020",
      description: getOvertimeDescription(item),
      costCentreCode: item.costCentreCode || employee?.costCentreCode || "120700",
      votCode: item.votCode || "B14101",
      amount: String(item.amount || 0),
    };
  };

  const openOvertimePicker = () => {
    if (!availableOvertimeApplications.length) {
      toast.error("Tiada permohonan OT/Tuntutan diluluskan yang boleh dipilih untuk bulan/tahun dan pekerja ini.");
      return;
    }
    setSelectedOtIds([]);
    setShowOtPicker(true);
  };

  const toggleOvertimeSelection = (otId) => {
    setSelectedOtIds((current) => (current.includes(otId) ? current.filter((id) => id !== otId) : [...current, otId]));
  };

  const addSelectedOvertimeItems = () => {
    const selectedRows = availableOvertimeApplications.filter((item) => selectedOtIds.includes(item.id || item.applicationNo));

    if (!selectedRows.length) {
      toast.error("Sila pilih sekurang-kurangnya satu permohonan OT/Tuntutan.");
      return;
    }

    setAdditionalItems((current) => [
      ...current,
      ...selectedRows.map((item) => buildAdditionalItemFromOvertime(item)),
    ]);
    setPayrollProcessStage("idle");
    setSelectedPayrollRecord(null);
    setShowOtPicker(false);
    setSelectedOtIds([]);
    toast.success(`${selectedRows.length} permohonan OT/Tuntutan berjaya ditambah ke payroll.`);
  };

  const editBatch = (batch) => {
    if (!canEditBatch(batch)) {
      toast.error("Batch yang telah dihantar ke pengesahan tidak boleh diedit di Proses Bayaran Gaji.");
      return;
    }

    const selectionCriteria = batch.selectionCriteria || {};
    setSetup({
      month: String(batch.month || "4"),
      year: String(batch.year || "2026"),
      selectionMode: batch.selectionMode || "ALL",
      category: selectionCriteria.category || "",
      tarafLantikan: selectionCriteria.tarafLantikan || "",
      selectedEmployeeIds: selectionCriteria.selectedEmployeeIds || [],
      description: batch.description || "",
    });
    setAdditionalItems(batch.additionalItems || []);
    setSavedBatch(batch);
    setActiveStep(0);
    setPayrollProcessStage("generated");
    setPayrollResultSearch("");
    setShowPayrollForm(true);
  };

  const deleteBatch = (batch) => {
    if (!canEditBatch(batch)) {
      toast.error("Hanya batch berstatus Draft boleh dipadam.");
      return;
    }
    payrollStorageService.remove("payroll_batches", batch.id);
    setVersion((current) => current + 1);
    toast.success("Draft batch payroll berjaya dipadam.");
  };

  const resetPayrollForm = () => {
    setActiveStep(0);
    setSavedBatch(null);
    setAdditionalItems([]);
    setSelectedPayrollRecord(null);
    setShowSummaryModal(false);
    setPayrollProcessStage("idle");
    setPayrollResultSearch("");
    setSetup({
      month: "4",
      year: "2026",
      selectionMode: "ALL",
      category: "",
      tarafLantikan: "",
      selectedEmployeeIds: [],
      description: "",
    });
  };

  const canGenerate = setup.month && setup.year && eligibleEmployees.length > 0;

  const handleGenerate = () => {
    if (!canGenerate) {
      toast.error("Sila pilih bulan, tahun dan sekurang-kurangnya seorang pekerja aktif.");
      return;
    }
    setActiveStep(2);
    setPayrollProcessStage("generated");
    setSelectedPayrollRecord(null);
    setPayrollResultSearch("");
    toast.success("Data pekerja ditarik dan kiraan gaji berjaya dijana.");
  };

  const openSummaryReview = () => {
    if (!generatedPayroll.length) {
      toast.error("Sila klik Jana Gaji dahulu sebelum semak ringkasan.");
      return;
    }
    setActiveStep(2);
    setShowSummaryModal(true);
  };

  const checkPayrollErrors = () => {
    const rowsToCheck = payrollProcessStage === "generated" ? generatedPayroll : eligibleEmployees;
    if (!rowsToCheck.length) {
      toast.error("Sila pilih bulan, tahun dan sekurang-kurangnya seorang pekerja aktif sebelum semak ralat.");
      return;
    }

    const missingBankAccount = rowsToCheck.filter((record) => !record.accountNumber).length;
    const missingAccountCode = payrollProcessStage === "generated"
      ? generatedPayroll.filter((record) =>
          (record.monthlySalaryBreakdownList || []).some((item) => !item.costCentreCode || item.costCentreCode === "-" || !item.votCode || item.votCode === "-"),
        ).length
      : 0;
    const negativeSalary = payrollProcessStage === "generated"
      ? generatedPayroll.filter((record) => Number(record.subNetTotal || 0) < 0).length
      : 0;
    const totalIssues = missingBankAccount + missingAccountCode + negativeSalary;

    if (!totalIssues) {
      toast.success("Semakan selesai. Tiada ralat akaun bank, kod akaun atau gaji negatif ditemui.");
      return;
    }

    toast.error(`Ralat ditemui: ${missingBankAccount} akaun bank kosong, ${missingAccountCode} kod akaun kosong, ${negativeSalary} gaji negatif.`);
  };

  const buildBatchPayload = (status = "Draft") => {
    const monthLabel = monthOptions.find((item) => item.value === setup.month)?.label || setup.month;
    const batchSequence = monthlyBatches.length + 1;
    const batchSequenceText = String(batchSequence).padStart(3, "0");
    const payReferenceText = String(60 + batchSequence).padStart(3, "0");
    const updatedAt = new Date().toISOString();
    const generatedAt = savedBatch?.generatedAt || savedBatch?.createdAt || updatedAt;
    const noBatch = savedBatch?.noBatch || savedBatch?.batchNo || `B${setup.year}${String(setup.month).padStart(2, "0")}${batchSequenceText} - PAY/${setup.year}/${payReferenceText}`;
    const payReferenceNo = savedBatch?.payReferenceNo || `PAY/${setup.year}/${payReferenceText}`;
    const verificationJson = buildVerificationJson(generatedPayroll);

    return {
      ...(savedBatch?.id ? { id: savedBatch.id } : {}),
      batchNo: noBatch,
      noBatch,
      payReferenceNo,
      batchType: "MONTHLY_SALARY",
      month: Number(setup.month),
      year: Number(setup.year),
      recordCount: generatedPayroll.length,
      totalOverall: summary.net,
      generatedAt,
      generatedTime: formatGeneratedTime(generatedAt),
      processDate: generatedAt.slice(0, 10),
      department: setup.selectionMode === "CATEGORY" ? setup.category || "Semua Jabatan" : "Semua Jabatan",
      description: setup.description || `Gaji Bulanan ${monthLabel} ${setup.year}`,
      status,
      selectionMode: setup.selectionMode,
      selectionCriteria: {
        category: setup.category,
        tarafLantikan: setup.tarafLantikan,
        selectedEmployeeIds: setup.selectedEmployeeIds,
      },
      employees: generatedPayroll.map((record) => ({
        staffNumber: record.staffNumber,
        staffName: record.staffName,
        departmentCode: record.departmentCode,
        accountNumber: record.accountNumber,
        bankCode: record.bankCode,
        netAmount: record.subNetTotal,
      })),
      earnings: generatedPayroll.flatMap((record) =>
        record.monthlySalaryBreakdownList
          .filter((item) => item.breakdownType === "INCOME")
          .map((item) => ({ staffNumber: record.staffNumber, description: item.description, amount: item.amount })),
      ),
      deductions: generatedPayroll.flatMap((record) =>
        record.monthlySalaryBreakdownList
          .filter((item) => item.breakdownType === "DEDUCT")
          .map((item) => ({ staffNumber: record.staffNumber, description: item.description, amount: item.amount })),
      ),
      employerContributions: generatedPayroll.flatMap((record) =>
        record.monthlySalaryBreakdownList
          .filter((item) => item.breakdownType === "EMPLOYER_CONTRIBUTION")
          .map((item) => ({ staffNumber: record.staffNumber, description: item.description, amount: item.amount })),
      ),
      additionalItems,
      salaryBreakdownList: verificationJson,
      verificationJson,
      totalGross: summary.gross,
      totalDeduction: summary.deduction,
      totalEmployerContribution: summary.contribution,
      totalNet: summary.net,
      createdAt: generatedAt,
      updatedAt,
      budgetCheckResult: "Belum Disemak",
    };
  };

  const saveBatch = (status = "Draft") => {
    if (!generatedPayroll.length) {
      toast.error("Tiada rekod gaji untuk disimpan.");
      return;
    }

    if (savedBatch && !canEditBatch(savedBatch)) {
      toast.error("Batch yang telah dihantar ke pengesahan tidak boleh disimpan semula.");
      return;
    }

    const payload = buildBatchPayload(status);
    const saved = savedBatch?.id
      ? payrollStorageService.update("payroll_batches", savedBatch.id, payload)
      : payrollStorageService.create("payroll_batches", payload);

    if (!saved) {
      toast.error("Batch payroll tidak berjaya disimpan.");
      return;
    }

    payrollStorageService.addAuditTrail(
      status === "Pending Verification" ? "SUBMIT_PAYROLL_APPROVAL" : "SAVE_DRAFT_PAYROLL",
      "payroll_batches",
      `${saved.batchNo} ${savedBatch?.id ? "dikemaskini" : "disimpan"} dengan status ${status}.`,
      savedBatch || "",
      saved,
    );
    setSavedBatch(saved);
    setActiveStep(3);
    setShowPayrollForm(false);
    setVersion((current) => current + 1);
    toast.success(status === "Pending Verification" ? "Draft payroll dihantar ke menu approval." : "Draft payroll berjaya disimpan.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Gaji Bulanan", "Proses Bayaran Gaji"]}
        title="Proses Bayaran Gaji"
        description="Jana gaji bulanan daripada setup pekerja aktif, tambah pendapatan/potongan/sumbangan tambahan, semak ringkasan dan simpan draft untuk approval."
        actionLabel="Add New Payroll"
        actionIcon={Plus}
        onAction={() => {
          resetPayrollForm();
          setShowPayrollForm(true);
        }}
      />

      {!showPayrollForm ? (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Senarai Batch Payroll</CardTitle>
                <p className="mt-1 text-sm text-slate-500">Pilih paparan draft atau bukan draft dalam satu table.</p>
              </div>
              <Select className="w-full md:w-56" value={batchViewFilter} onChange={(event) => setBatchViewFilter(event.target.value)}>
                <option value="ALL">Semua Batch</option>
                <option value="DRAFT">Draft Sahaja</option>
                <option value="NON_DRAFT">Bukan Draft</option>
              </Select>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={[
                  { key: "noBatch", header: "NO BATCH", render: (row) => getDisplayBatchNo(row) },
                  { key: "month", header: "BULAN" },
                  { key: "year", header: "TAHUN" },
                  { key: "recordCount", header: "BILANGAN REKOD", render: (row) => row.recordCount || row.salaryBreakdownList?.length || row.employees?.length || 0 },
                  { key: "totalOverall", header: "Jumlah Keseluruhan (RM)", render: (row) => formatCurrency(row.totalOverall ?? row.totalNet ?? row.totalGross) },
                  { key: "totalGross", header: "Jumlah Gaji Kasar (RM)", render: (row) => formatCurrency(row.totalGross) },
                  { key: "totalNet", header: "Jumlah Gaji Bersih (RM)", render: (row) => formatCurrency(row.totalNet) },
                  { key: "generatedTime", header: "TARIKH DIJANA", render: (row) => row.generatedTime || formatGeneratedTime(row.generatedAt || row.createdAt) },
                  { key: "status", header: "STATUS", render: (row) => <StatusBadge status={getBatchStatusLabel(row.status)} /> },
                  {
                    key: "action",
                    header: "TINDAKAN",
                    render: (row) => (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => setViewBatch(row)}>
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button size="sm" variant="outline" disabled={!canEditBatch(row)} onClick={() => editBatch(row)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" disabled={!canEditBatch(row)} onClick={() => deleteBatch(row)}>
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    ),
                  },
                ]}
                data={filteredBatchRows}
                emptyMessage="Tiada batch payroll untuk paparan ini."
              />
            </CardContent>
          </Card>

          {viewBatch ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>View Batch: {getDisplayBatchNo(viewBatch)}</CardTitle>
                <Button variant="outline" onClick={() => setViewBatch(null)}>Tutup</Button>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Bulan / Tahun</p>
                    <p className="mt-1 font-semibold text-slate-900">{viewBatch.month} / {viewBatch.year}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Bilangan Rekod</p>
                    <p className="mt-1 font-semibold text-slate-900">{viewBatch.recordCount || viewBatch.salaryBreakdownList?.length || viewBatch.employees?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Jumlah Keseluruhan</p>
                    <p className="mt-1 font-semibold text-slate-900">{formatCurrency(viewBatch.totalOverall ?? viewBatch.totalNet ?? viewBatch.totalGross)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : (
        <>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShowPayrollForm(false)}>
              Kembali Ke Senarai Batch
            </Button>
          </div>

      {payrollProcessStage === "generated" ? (
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Batch Payroll</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <Field label="NO BATCH">
              <Input value={savedBatch ? getDisplayBatchNo(savedBatch) : nextBatchPreview} readOnly />
            </Field>
            <Field label="BULAN">
              <Input value={setup.month} readOnly />
            </Field>
            <Field label="TAHUN">
              <Input value={setup.year} readOnly />
            </Field>
            <Field label="BILANGAN REKOD">
              <Input value={summary.employeeCount} readOnly />
            </Field>
            <Field label="Jumlah Keseluruhan (RM)">
              <Input value={formatCurrency(summary.net)} readOnly />
            </Field>
            <Field label="Jumlah Pendapatan (RM)">
              <Input value={formatCurrency(summary.gross)} readOnly />
            </Field>
            <Field label="Jumlah Potongan (RM)">
              <Input value={formatCurrency(summary.deduction)} readOnly />
            </Field>
            <Field label="Jumlah Sumbangan (RM)">
              <Input value={formatCurrency(summary.contribution)} readOnly />
            </Field>
            <Field label="Keterangan" className="md:col-span-2">
              <Textarea value={setup.description || "-"} readOnly rows={3} />
            </Field>
          </CardContent>
        </Card>
      ) : null}

      <Stepper steps={steps} activeStep={activeStep} />

      <Card>
        <CardHeader>
          <CardTitle>1. Pilih Bulan, Tahun & Kaedah Jana</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <Field label="Bulan">
            <Select value={setup.month} onChange={(event) => updateSetup("month", event.target.value)}>
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Tahun">
            <Input type="number" min="2020" value={setup.year} onChange={(event) => updateSetup("year", event.target.value)} />
          </Field>
          <Field label="Jana Berdasarkan">
            <Select value={setup.selectionMode} onChange={(event) => updateSetup("selectionMode", event.target.value)}>
              <option value="ALL">Jana Semua Pekerja Aktif</option>
              <option value="CATEGORY">By Kategori / Jabatan</option>
              <option value="APPOINTMENT">By Taraf Lantikan</option>
              <option value="CUSTOM">Pick & Choose Pekerja</option>
            </Select>
          </Field>
          {setup.selectionMode === "CATEGORY" ? (
            <Field label="Kategori / Jabatan">
              <Select value={setup.category} onChange={(event) => updateSetup("category", event.target.value)}>
                <option value="">Semua Jabatan</option>
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </Select>
            </Field>
          ) : null}
          {setup.selectionMode === "APPOINTMENT" ? (
            <Field label="Taraf Lantikan">
              <Select value={setup.tarafLantikan} onChange={(event) => updateSetup("tarafLantikan", event.target.value)}>
                <option value="">Semua Taraf Lantikan</option>
                {appointmentOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </Select>
            </Field>
          ) : null}
          <Field label="Keterangan" className="md:col-span-4">
            <Textarea
              value={setup.description}
              onChange={(event) => updateSetup("description", event.target.value)}
              placeholder="Contoh: Gaji Bulanan April 2026 untuk semua pekerja aktif"
              rows={3}
            />
          </Field>
        </CardContent>
      </Card>

      {setup.selectionMode === "CUSTOM" ? (
        <Card>
          <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Pick & Choose Pekerja</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                {setup.selectedEmployeeIds.length} daripada {activeSalaryEmployees.length} pekerja aktif dipilih.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={selectEmployeePickerRows} disabled={!filteredEmployeePickerRows.length}>
                <Users className="h-4 w-4" />
                Pilih Semua Paparan
              </Button>
              <Button variant="outline" onClick={clearEmployeeSelection} disabled={!setup.selectedEmployeeIds.length}>
                Reset Pilihan
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <Input
                className="md:max-w-md"
                value={employeePickerSearch}
                onChange={(event) => setEmployeePickerSearch(event.target.value)}
                placeholder="Cari nama, no pekerja, jabatan, jawatan, taraf lantikan..."
              />
              <p className="text-sm text-slate-500">{filteredEmployeePickerRows.length} rekod dipaparkan</p>
            </div>
            <DataTable
              columns={[
                {
                  key: "selected",
                  header: "Pilih",
                  render: (employee) => (
                    <Checkbox
                      checked={setup.selectedEmployeeIds.includes(employee.id)}
                      onCheckedChange={() => toggleEmployee(employee.id)}
                    />
                  ),
                },
                { key: "staffNumber", header: "No Pekerja" },
                { key: "staffName", header: "Nama" },
                { key: "jabatan", header: "Jabatan", render: (employee) => employee.jabatan || "-" },
                { key: "jawatan", header: "Jawatan", render: (employee) => employee.jawatan || "-" },
                { key: "tarafLantikan", header: "Taraf Lantikan", render: (employee) => employee.tarafLantikan || "-" },
                { key: "gajiPokok", header: "Gaji Pokok", render: (employee) => formatCurrency(employee.gajiPokok) },
              ]}
              data={filteredEmployeePickerRows}
              emptyMessage="Tiada pekerja aktif dijumpai untuk carian ini."
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>2. Maklumat Tambahan Payroll</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Masukkan OT, pendapatan tambahan, potongan tambahan atau sumbangan majikan jika ada.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={openOvertimePicker}>
              Tambah Item Dari OT
            </Button>
            <Button onClick={addAdditionalItem}>
              <Plus className="h-4 w-4" />
              Tambah Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {additionalItems.length ? (
            additionalItems.map((item) => (
              <div key={item.id} className="grid gap-3 rounded-xl border border-slate-200 p-3 md:grid-cols-8">
                <Select value={item.employeeScope} onChange={(event) => updateAdditionalItem(item.id, "employeeScope", event.target.value)}>
                  <option value="ALL">Semua dipilih</option>
                  <option value="EMPLOYEE">Pekerja tertentu</option>
                </Select>
                <Select
                  value={item.employeeId}
                  disabled={item.employeeScope === "ALL"}
                  onChange={(event) => updateAdditionalItem(item.id, "employeeId", event.target.value)}
                >
                  <option value="">Pilih pekerja</option>
                  {eligibleEmployees.map((employee) => (
                    <option key={employee.id} value={employee.id}>{employee.staffNumber} - {employee.staffName}</option>
                  ))}
                </Select>
                <Select value={item.type} onChange={(event) => updateAdditionalItem(item.id, "type", event.target.value)}>
                  <option value="INCOME">Pendapatan / OT</option>
                  <option value="DEDUCT">Potongan</option>
                  <option value="EMPLOYER_CONTRIBUTION">Sumbangan</option>
                </Select>
                <Select value={item.code} onChange={(event) => applyAdditionalSalaryCode(item.id, event.target.value)}>
                  <option value="">Pilih kod gaji</option>
                  {salaryCodes.map((salaryCode) => (
                    <option key={salaryCode.id || salaryCode.salaryCode} value={salaryCode.salaryCode}>
                      {salaryCode.salaryCode} - {salaryCode.salaryName}
                    </option>
                  ))}
                </Select>
                <Input value={item.description} onChange={(event) => updateAdditionalItem(item.id, "description", event.target.value)} placeholder="Keterangan" />
                <Input value={item.costCentreCode} onChange={(event) => updateAdditionalItem(item.id, "costCentreCode", event.target.value)} placeholder="Pusat kos" />
                <Input type="number" min="0" step="0.01" value={item.amount} onChange={(event) => updateAdditionalItem(item.id, "amount", event.target.value)} placeholder="Amaun" />
                <Button variant="ghost" onClick={() => removeAdditionalItem(item.id)}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
              Tiada maklumat tambahan. Sistem akan jana berdasarkan gaji pokok dan item tetap di profil pekerja.
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog open={showOtPicker}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Pilih Permohonan OT/Tuntutan</DialogTitle>
            <DialogDescription>
              Pilih permohonan yang telah diluluskan untuk dimasukkan ke proses bayaran gaji bulan {monthLabel} {setup.year}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-6 py-5">
            <DataTable
              columns={[
                {
                  key: "selected",
                  header: "Pilih",
                  render: (row) => {
                    const otId = row.id || row.applicationNo;
                    return (
                      <Checkbox
                        checked={selectedOtIds.includes(otId)}
                        onCheckedChange={() => toggleOvertimeSelection(otId)}
                      />
                    );
                  },
                },
                { key: "applicationNo", header: "No Permohonan" },
                { key: "staffNumber", header: "No Pekerja" },
                { key: "staffName", header: "Nama" },
                { key: "description", header: "Penerangan" },
                { key: "dateIncurred", header: "Tarikh", render: (row) => row.dateIncurred || row.otDate },
                { key: "expenseCategory", header: "Kategori", render: (row) => row.expenseCategory || "Kerja Lebih Masa" },
                { key: "amount", header: "Jumlah", render: (row) => formatCurrency(row.amount) },
              ]}
              data={availableOvertimeApplications}
              emptyMessage="Tiada permohonan OT/Tuntutan diluluskan yang boleh dipilih."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOtPicker(false)}>Batal</Button>
            <Button onClick={addSelectedOvertimeItems} disabled={!selectedOtIds.length}>
              <Plus className="h-4 w-4" />
              Tambah Ke Payroll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleGenerate}>
            <span>Jana Gaji</span>
          </Button>
          <Button variant="outline" onClick={checkPayrollErrors}>
            <span>Semak Ralat</span>
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Button variant="outline" onClick={openSummaryReview} disabled={!generatedPayroll.length}>
            Semakan Ringkasan
          </Button>
          <Button onClick={() => saveBatch("Pending Verification")} disabled={!generatedPayroll.length}>
            <Send className="h-4 w-4" />
            Hantar Ke Approval
          </Button>
          <Button variant="outline" onClick={() => saveBatch("Draft")} disabled={!generatedPayroll.length}>
            Simpan Draft
          </Button>
          <Button variant="outline" onClick={resetPayrollForm}>
            Reset
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <Input
            className="md:max-w-md"
            value={payrollResultSearch}
            onChange={(event) => setPayrollResultSearch(event.target.value)}
            placeholder="Cari nama, no pekerja, jabatan, jawatan, bank..."
          />
          <p className="text-sm text-slate-500">
            {filteredPayrollTableRows.length} daripada {payrollTableRows.length} rekod dipaparkan
          </p>
        </div>

        <DataTable
          columns={payrollProcessStage === "generated" ? [
            {
              key: "selected",
              header: "Pilih",
              render: (row) => (
                <Checkbox
                  checked={Boolean(generatedPayroll.find((item) => item.staffNumber === row.staffNumber))}
                  onCheckedChange={() => toggleGeneratedEmployee(row.staffNumber)}
                />
              ),
            },
            { key: "staffNumber", header: "No. Pekerja" },
            {
              key: "staffName",
              header: "Nama",
              render: (row) => (
                <button type="button" className="text-left font-semibold text-primary hover:underline" onClick={() => setSelectedPayrollRecord(row)}>
                  {row.staffName}
                </button>
              ),
            },
            { key: "departmentCode", header: "Jabatan" },
            { key: "basicSalary", header: "Gaji Pokok", render: (row) => formatCurrency(getBasicSalary(row)) },
            { key: "subIncomeTotal", header: "Pendapatan", render: (row) => formatCurrency(row.subIncomeTotal) },
            { key: "subDeductTotal", header: "Potongan", render: (row) => formatCurrency(row.subDeductTotal) },
            { key: "employerContributionTotal", header: "Sumbangan", render: (row) => formatCurrency(row.employerContributionTotal) },
            { key: "subNetTotal", header: "Gaji Bersih", render: (row) => formatCurrency(row.subNetTotal) },
            { key: "status", header: "Status", render: () => <StatusBadge status="Ready" /> },
          ] : [
            { key: "staffNumber", header: "No. Pekerja" },
            { key: "staffName", header: "Nama" },
            { key: "departmentCode", header: "Jabatan" },
            { key: "status", header: "Status", render: () => <StatusBadge status="Not Ready" /> },
          ]}
          data={filteredPayrollTableRows}
          emptyMessage="Klik Jana Gaji untuk papar senarai payroll pekerja dipilih."
          footerRows={payrollProcessStage === "generated" ? [
            {
              key: "payroll-total",
              cells: [
                { key: "label", colSpan: 4, className: "text-right text-slate-900", content: `Jumlah Keseluruhan (${summary.employeeCount} pekerja)` },
                { key: "basicSalary", className: "text-slate-900", content: formatCurrency(sum(generatedPayroll, "basicSalary")) },
                { key: "income", className: "text-slate-900", content: formatCurrency(summary.gross) },
                { key: "deduction", className: "text-slate-900", content: formatCurrency(summary.deduction) },
                { key: "contribution", className: "text-slate-900", content: formatCurrency(summary.contribution) },
                { key: "net", className: "text-slate-900", content: formatCurrency(summary.net) },
                { key: "status", content: "" },
              ],
            },
          ] : []}
        />
      </div>

      {selectedPayrollRecord ? (
        <PayrollEmployeePayslipModal record={selectedPayrollRecord} onClose={() => setSelectedPayrollRecord(null)} />
      ) : null}

      {showSummaryModal ? (
        <PayrollSummaryModal records={generatedPayroll} onClose={() => setShowSummaryModal(false)} />
      ) : null}

      {savedBatch ? (
        <Card>
          <CardHeader>
            <CardTitle>4. Menu Pengesahan / Approval</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold text-slate-900">{savedBatch.batchNo}</p>
              <p className="text-sm text-slate-500">
                Batch telah disimpan. Status semasa: <StatusBadge status={savedBatch.status} />
              </p>
            </div>
            <p className="text-sm text-slate-500">
              Seterusnya buka menu <span className="font-semibold text-slate-900">Pengesahan Pembayaran Gaji</span> untuk semak dan approve.
            </p>
          </CardContent>
        </Card>
      ) : null}
        </>
      )}
    </div>
  );
}
