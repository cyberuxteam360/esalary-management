import { useMemo } from "react";
import { BarChart3, BriefcaseBusiness, CircleDollarSign, Landmark, ReceiptText, Scale, Users } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import CategoryBarChart from "@/components/dashboard/CategoryBarChart";
import StatusPieChart from "@/components/dashboard/StatusPieChart";
import payrollStorageService from "@/services/payrollStorageService";
import { buildLedgerSummary, flattenBreakdownRecords, formatCurrency, getUniqueValues } from "@/utils/payrollUtils";

export default function PayrollDashboardPage() {
  payrollStorageService.seedIfEmpty();

  const employees = payrollStorageService.getAll("payroll_employees");
  const salaryCodes = payrollStorageService.getAll("payroll_salary_codes");
  const batches = payrollStorageService.getAll("payroll_batches");
  const breakdownRecords = payrollStorageService.getAll("payroll_monthly_salary_breakdowns");
  const vouchers = payrollStorageService.getAll("payroll_vouchers");
  const audits = payrollStorageService.getAll("payroll_audit_trails");
  const breakdownDetail = flattenBreakdownRecords(breakdownRecords);
  const ledger = buildLedgerSummary(breakdownRecords);

  const activeEmployees = employees.filter((item) => item.status === "Aktif").length;
  const activeSalaryCodes = salaryCodes.filter((item) => item.status === "Aktif").length;
  const pendingVerificationBatches = batches.filter((item) => item.status === "Pending Verification").length;
  const currentMonthlySalaryTotal = batches
    .filter((item) => item.batchType === "MONTHLY_SALARY")
    .reduce((sum, item) => sum + Number(item.totalNet || 0), 0);
  const totalDeduction = breakdownRecords.reduce((sum, item) => sum + Number(item.subDeductTotal || 0), 0);
  const totalAgencyPayment = batches.reduce(
    (sum, batch) => sum + (batch.agencyPayments || []).reduce((batchSum, item) => batchSum + Number(item.totalAmount || 0), 0),
    0,
  );

  const charts = useMemo(() => {
    const monthlyMap = batches.reduce((acc, batch) => {
      const key = `${batch.year}-${String(batch.month).padStart(2, "0")}`;
      acc[key] = (acc[key] || 0) + Number(batch.totalNet || 0);
      return acc;
    }, {});

    const paymentMap = batches.reduce(
      (acc, batch) => ({
        ...acc,
        [batch.batchType]: (acc[batch.batchType] || 0) + Number(batch.totalNet || 0),
      }),
      {},
    );

    const agencyMap = breakdownDetail
      .filter((item) => item.breakdownType === "DEDUCT")
      .reduce((acc, item) => ({ ...acc, [item.description]: (acc[item.description] || 0) + Number(item.amount || 0) }), {});

    const batchStatusMap = batches.reduce((acc, batch) => ({ ...acc, [batch.status]: (acc[batch.status] || 0) + 1 }), {});
    const departmentMap = breakdownRecords.reduce((acc, record) => ({ ...acc, [record.departmentCode]: (acc[record.departmentCode] || 0) + Number(record.subNetTotal || 0) }), {});
    const costCentreMap = breakdownDetail.reduce(
      (acc, item) => ({ ...acc, [item.costCentreCode]: (acc[item.costCentreCode] || 0) + Number(item.amount || 0) }),
      {},
    );

    const toChart = (source) => Object.entries(source).map(([name, value]) => ({ name, value: Number(value.toFixed ? value.toFixed(2) : value) }));

    return {
      monthly: toChart(monthlyMap),
      paymentType: toChart(paymentMap),
      agency: toChart(agencyMap),
      batchStatus: toChart(batchStatusMap),
      department: toChart(departmentMap),
      costCentre: toChart(costCentreMap),
    };
  }, [batches, breakdownDetail, breakdownRecords]);

  const unpaidAgencyRows = batches.flatMap((batch) =>
    (batch.agencyPayments || [])
      .filter((item) => item.status !== "Paid")
      .map((item, index) => ({ id: `${batch.id}-${index}`, batchNo: batch.batchNo, ...item })),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Dashboard"]}
        title="Dashboard Gaji"
        description="Ringkasan keseluruhan modul Pengurusan Gaji berdasarkan localStorage, termasuk batch gaji, salary breakdown, audit trail dan keseimbangan lejer."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Users} title="Jumlah Pekerja Aktif" value={activeEmployees} description="Bilangan pekerja aktif dalam storan tempatan" />
        <StatCard icon={BriefcaseBusiness} title="Jumlah Kod Gaji Aktif" value={activeSalaryCodes} description="Kod gaji aktif yang boleh digunakan" tone="text-emerald-600" />
        <StatCard icon={ReceiptText} title="Jumlah Batch Gaji" value={batches.length} description="Termasuk batch bulanan, bonus, tuntutan dan GCR" tone="text-blue-600" />
        <StatCard icon={Scale} title="Batch Menunggu Pengesahan" value={pendingVerificationBatches} description="Batch yang perlu tindakan verifier" tone="text-amber-600" />
        <StatCard icon={CircleDollarSign} title="Gaji Bulanan Semasa" value={formatCurrency(currentMonthlySalaryTotal)} description="Jumlah bayaran bersih semua batch bulanan" tone="text-cyan-600" />
        <StatCard icon={Landmark} title="Jumlah Potongan" value={formatCurrency(totalDeduction)} description="Jumlah potongan dari salary breakdown" tone="text-rose-600" />
        <StatCard icon={BarChart3} title="Bayaran Agensi" value={formatCurrency(totalAgencyPayment)} description="Jumlah potongan/agihan kepada agensi" tone="text-violet-600" />
        <StatCard icon={ReceiptText} title="Jumlah Baucer" value={vouchers.length} description="Baucer mock yang telah dijana" tone="text-slate-600" />
        <StatCard icon={BarChart3} title="Rekod Salary Breakdown" value={breakdownRecords.length} description="Parent records disimpan dalam JSON guideline" tone="text-primary" />
        <StatCard icon={Scale} title="Status Lejer" value={ledger.status} description={`${formatCurrency(ledger.totalDebit)} debit vs ${formatCurrency(ledger.totalCredit)} credit`} tone={ledger.status === "Balanced" ? "text-emerald-600" : "text-rose-600"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <CategoryBarChart data={charts.monthly} title="Ringkasan Gaji Mengikut Bulan" />
        <CategoryBarChart data={charts.paymentType} title="Pecahan Bayaran: Gaji, Bonus, Tuntutan, GCR" />
        <CategoryBarChart data={charts.agency} title="Pecahan Potongan Mengikut Agensi" />
        <StatusPieChart data={charts.batchStatus} title="Status Batch Gaji" />
        <CategoryBarChart data={charts.department} title="Breakdown Mengikut Department Code" />
        <CategoryBarChart data={charts.costCentre} title="Breakdown Mengikut Cost Centre Code" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <DataTable
          columns={[
            { key: "batchNo", header: "Batch No" },
            { key: "batchType", header: "Jenis" },
            { key: "month", header: "Bulan" },
            { key: "year", header: "Tahun" },
            { key: "totalNet", header: "Total Net", render: (row) => formatCurrency(row.totalNet) },
            { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={batches.slice(0, 5)}
          emptyMessage="Tiada batch terbaru."
        />

        <DataTable
          columns={[
            { key: "staffNumber", header: "Staff No" },
            { key: "staffName", header: "Staff Name" },
            { key: "departmentCode", header: "Dept" },
            { key: "subNetTotal", header: "Net Total", render: (row) => formatCurrency(row.subNetTotal) },
            { key: "bankCode", header: "Bank" },
          ]}
          data={breakdownRecords.slice(0, 5)}
          emptyMessage="Tiada salary breakdown terbaru."
        />

        <DataTable
          columns={[
            { key: "batchNo", header: "Batch No" },
            { key: "agencyCode", header: "Agency" },
            { key: "agencyName", header: "Agency Name" },
            { key: "totalAmount", header: "Total Amount", render: (row) => formatCurrency(row.totalAmount) },
            { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status === "Pending" ? "Draft" : row.status} /> },
          ]}
          data={unpaidAgencyRows.slice(0, 5)}
          emptyMessage="Tiada bayaran agensi belum selesai."
        />

        <DataTable
          columns={[
            { key: "createdAt", header: "Tarikh" },
            { key: "action", header: "Action" },
            { key: "module", header: "Module" },
            { key: "description", header: "Description" },
          ]}
          data={audits.slice(0, 5)}
          emptyMessage="Tiada audit trail terbaru."
        />
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
        Filter unik yang tersedia dalam demo data: {getUniqueValues(breakdownRecords, (item) => item.departmentCode).join(", ")}.
      </div>
    </div>
  );
}
