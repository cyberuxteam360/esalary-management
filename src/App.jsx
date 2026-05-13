import { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import PayrollDashboardPage from "@/pages/payroll/dashboard/PayrollDashboardPage";
import EmployeesPage from "@/pages/payroll/maintenance/EmployeesPage";
import SalaryCodesPage from "@/pages/payroll/maintenance/SalaryCodesPage";
import IntegrationsPage from "@/pages/payroll/maintenance/IntegrationsPage";
import SalaryBreakdownPage from "@/pages/payroll/monthly/SalaryBreakdownPage";
import MonthlyPayrollProcessPage from "@/pages/payroll/monthly/MonthlyPayrollProcessPage";
import MonthlyPayrollVerificationPage from "@/pages/payroll/monthly/MonthlyPayrollVerificationPage";
import OvertimeApplicationPage from "@/pages/payroll/monthly/OvertimeApplicationPage";
import PayrollPhasePlaceholderPage from "@/pages/payroll/PayrollPhasePlaceholderPage";
import { seedIfEmpty as seedPayrollIfEmpty } from "@/services/payrollStorageService";

const navigation = [
  { key: "payroll-dashboard", label: "Dashboard" },
  {
    key: "payroll-maintenance",
    label: "Penyelenggaraan",
    children: [
      { key: "payroll-employees", label: "Pekerja" },
      { key: "payroll-salary-codes", label: "Kod Gaji" },
      { key: "payroll-banks", label: "Bank & Text File Setting" },
      { key: "payroll-integrations", label: "Integrasi" },
    ],
  },
  {
    key: "payroll-monthly",
    label: "Gaji Bulanan",
    children: [
      { key: "payroll-overtime-applications", label: "Permohonan OT/Tuntutan" },
      { key: "payroll-monthly-process", label: "Proses Bayaran Gaji" },
      { key: "payroll-monthly-verification", label: "Pengesahan Pembayaran Gaji" },
      { key: "payroll-agency-payments", label: "Senarai Bayaran Ke Agensi" },
    ],
  },
  {
    key: "payroll-bonus",
    label: "Bonus / Tuntutan",
    children: [
      { key: "payroll-bonus-process", label: "Proses Bonus / Tuntutan" },
      { key: "payroll-bonus-verification", label: "Pengesahan Bonus / Tuntutan" },
      { key: "payroll-bonus-agencies", label: "Senarai Bayaran Ke Agensi" },
    ],
  },
  {
    key: "payroll-gcr",
    label: "GCR Tahunan",
    children: [
      { key: "payroll-gcr-process", label: "Proses Rekod GCR" },
      { key: "payroll-gcr-verification", label: "Pengesahan Pembayaran GCR" },
      { key: "payroll-gcr-agencies", label: "Senarai Bayaran Ke Agensi" },
    ],
  },
];

const mobileOptions = [
  { key: "payroll-dashboard", label: "Dashboard" },
  { key: "payroll-employees", label: "Penyelenggaraan > Pekerja" },
  { key: "payroll-salary-codes", label: "Penyelenggaraan > Kod Gaji" },
  { key: "payroll-banks", label: "Penyelenggaraan > Bank & Text File Setting" },
  { key: "payroll-integrations", label: "Penyelenggaraan > Integrasi" },
  { key: "payroll-overtime-applications", label: "Gaji Bulanan > Permohonan OT/Tuntutan" },
  { key: "payroll-monthly-process", label: "Gaji Bulanan > Proses Bayaran Gaji" },
  { key: "payroll-monthly-verification", label: "Gaji Bulanan > Pengesahan Pembayaran Gaji" },
  { key: "payroll-agency-payments", label: "Gaji Bulanan > Senarai Bayaran Ke Agensi" },
  { key: "payroll-bonus-process", label: "Bonus / Tuntutan > Proses Bonus / Tuntutan" },
  { key: "payroll-bonus-verification", label: "Bonus / Tuntutan > Pengesahan Bonus / Tuntutan" },
  { key: "payroll-bonus-agencies", label: "Bonus / Tuntutan > Senarai Bayaran Ke Agensi" },
  { key: "payroll-gcr-process", label: "GCR Tahunan > Proses Rekod GCR" },
  { key: "payroll-gcr-verification", label: "GCR Tahunan > Pengesahan Pembayaran GCR" },
  { key: "payroll-gcr-agencies", label: "GCR Tahunan > Senarai Bayaran Ke Agensi" },
];

function placeholderProps(breadcrumbItems, title, description, moduleKey) {
  return { breadcrumbItems, title, description, moduleKey };
}

export default function App() {
  const [currentPage, setCurrentPage] = useState("payroll-dashboard");

  useEffect(() => {
    seedPayrollIfEmpty();
  }, []);

  const content = useMemo(
    () => ({
      "payroll-dashboard": <PayrollDashboardPage />,
      "payroll-employees": <EmployeesPage />,
      "payroll-salary-codes": <SalaryCodesPage />,
      "payroll-salary-breakdown": <SalaryBreakdownPage />,
      "payroll-banks": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Penyelenggaraan", "Bank & Text File Setting"], "Bank & Text File Setting", "Konfigurasi bank, format fail teks, mapping header/detail/footer dan preview fail bank.", "banks")} />,
      "payroll-integrations": <IntegrationsPage />,
      "payroll-monthly-process": <MonthlyPayrollProcessPage />,
      "payroll-overtime-applications": <OvertimeApplicationPage />,
      "payroll-monthly-verification": <MonthlyPayrollVerificationPage />,
      "payroll-agency-payments": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Gaji Bulanan", "Senarai Bayaran Ke Agensi"], "Senarai Bayaran Ke Agensi", "Paparan bayaran agensi hasil potongan pekerja dan caruman majikan mengikut batch payroll.", "agency-payments")} />,
      "payroll-bonus-process": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Bonus / Tuntutan", "Proses Bonus / Tuntutan"], "Proses Bonus / Tuntutan", "Cipta batch bonus atau tuntutan dengan input amaun manual dan import dummy.", "bonus-process")} />,
      "payroll-bonus-verification": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Bonus / Tuntutan", "Pengesahan Bonus / Tuntutan"], "Pengesahan Bonus / Tuntutan", "Workflow semakan, bajet, baucer, text file dan pembayaran untuk batch bonus/tuntutan.", "bonus-verification")} />,
      "payroll-bonus-agencies": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Bonus / Tuntutan", "Senarai Bayaran Ke Agensi"], "Senarai Bayaran Ke Agensi Bonus / Tuntutan", "Senarai agensi yang menerima potongan berkaitan batch bonus dan tuntutan.", "bonus-agencies")} />,
      "payroll-gcr-process": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "GCR Tahunan", "Proses Rekod GCR"], "Proses Rekod GCR", "Rekod jumlah hari GCR, formula amaun dan jana liability ledger mock.", "gcr-process")} />,
      "payroll-gcr-verification": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "GCR Tahunan", "Pengesahan Pembayaran GCR"], "Pengesahan Pembayaran GCR", "Semak dan sahkan batch GCR tahunan sebelum pembayaran dan posting lejer.", "gcr-verification")} />,
      "payroll-gcr-agencies": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "GCR Tahunan", "Senarai Bayaran Ke Agensi"], "Senarai Bayaran Ke Agensi GCR", "Paparan transaksi agensi berkaitan pembayaran GCR tahunan.", "gcr-agencies")} />,
      "payroll-budget-check": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "Semak Bajet"], "Semak Bajet", "Paparan keputusan semakan bajet mock bagi setiap batch payroll dan amaun dimohon.", "budget-check")} />,
      "payroll-voucher": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "Baucer"], "Baucer", "Senarai mock baucer yang dijana daripada batch payroll untuk demo client.", "voucher")} />,
      "payroll-ledger": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "Lejer"], "Lejer", "Paparan transaksi debit/kredit, balance status dan ringkasan posting ledger payroll.", "ledger")} />,
      "payroll-mt940": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "MT940"], "MT940", "Upload dummy MT940, padanan transaksi bank dan status matched/unmatched.", "mt940")} />,
      "payroll-bank-text-file": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "Text File Bank"], "Text File Bank", "Preview, senarai dan muat turun fail bank yang dijana daripada batch payroll.", "bank-text-file")} />,
      "payroll-integration-log": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Integrasi", "Log Integrasi"], "Log Integrasi", "Audit trail untuk semua aktiviti integrasi, mock API dan penjanaan fail.", "integration-log")} />,
      "payroll-report-salary": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Gaji"], "Laporan Gaji", "Ringkasan pembayaran gaji bulanan mengikut bulan, tahun, jabatan dan status batch.", "report-salary")} />,
      "payroll-report-deduction": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Potongan"], "Laporan Potongan", "Analitik potongan pekerja mengikut kod gaji, agensi dan jabatan.", "report-deduction")} />,
      "payroll-report-agency": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Agensi"], "Laporan Agensi", "Laporan bayaran ke agensi dan pembekal berdasarkan batch payroll dan kategori potongan.", "report-agency")} />,
      "payroll-report-bonus": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Bonus / Tuntutan"], "Laporan Bonus / Tuntutan", "Paparan laporan pembayaran bonus dan tuntutan untuk demo eksport dan cetakan.", "report-bonus")} />,
      "payroll-report-gcr": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan GCR"], "Laporan GCR", "Laporan tahunan pembayaran GCR dan liability berkaitan.", "report-gcr")} />,
      "payroll-report-ledger": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Lejer"], "Laporan Lejer", "Laporan transaksi lejer, total debit/kredit dan balance status.", "report-ledger")} />,
      "payroll-report-audit": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Laporan", "Laporan Audit Trail"], "Laporan Audit Trail", "Laporan audit trail bagi semua tindakan CRUD dan proses payroll.", "report-audit")} />,
      "payroll-role-permission": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Tetapan", "Role & Permission"], "Role & Permission", "Permission matrix untuk view, create, edit, delete, verify dan post ledger.", "role-permission")} />,
      "payroll-system-parameter": <PayrollPhasePlaceholderPage {...placeholderProps(["Pengurusan Gaji", "Tetapan", "Parameter Sistem"], "Parameter Sistem", "Tetapan global tahun gaji, default bank, payment method dan feature toggle payroll.", "system-parameter")} />,
    }),
    [],
  );

  return (
    <AppLayout navigation={navigation} selectOptions={mobileOptions} currentPage={currentPage} onNavigate={setCurrentPage}>
      {content[currentPage]}
    </AppLayout>
  );
}
