const departmentCatalog = [
  { code: "JKEW", name: "Jabatan Kewangan" },
  { code: "JKP", name: "Jabatan Khidmat Pengurusan" },
  { code: "JKT", name: "Jabatan Kejuruteraan" },
  { code: "JPR", name: "Jabatan Perancangan" },
  { code: "JPG", name: "Jabatan Penguatkuasaan" },
];

const bankSeeds = [
  { id: "BNK-001", bankCode: "MBBEMYKL", bankName: "Maybank", fileFormat: "TXT", delimiter: "|", encoding: "UTF-8", fileExtension: ".txt", hasHeader: true, hasFooter: true, accountNumberLength: 12, companyId: "MBSJ01", employerReferenceNo: "REF-MBSJ-001", paymentCode: "PAY01", status: "Aktif", headerFields: [{ fieldName: "Record Type", sourceField: "HEADER", length: 1, padding: "LEFT", defaultValue: "H", orderNo: 1 }], detailFields: [{ fieldName: "Account Number", sourceField: "accountNumber", length: 16, padding: "RIGHT", defaultValue: "", orderNo: 1 }], footerFields: [{ fieldName: "Record Type", sourceField: "FOOTER", length: 1, padding: "LEFT", defaultValue: "F", orderNo: 1 }] },
  { id: "BNK-002", bankCode: "CIBBMYKL", bankName: "CIMB Bank", fileFormat: "CSV", delimiter: ",", encoding: "UTF-8", fileExtension: ".csv", hasHeader: true, hasFooter: false, accountNumberLength: 14, companyId: "MBSJ02", employerReferenceNo: "REF-MBSJ-002", paymentCode: "PAY02", status: "Aktif", headerFields: [], detailFields: [], footerFields: [] },
  { id: "BNK-003", bankCode: "RHBBMYKL", bankName: "RHB Bank", fileFormat: "FIXED_LENGTH", delimiter: "", encoding: "UTF-8", fileExtension: ".txt", hasHeader: true, hasFooter: true, accountNumberLength: 12, companyId: "MBSJ03", employerReferenceNo: "REF-MBSJ-003", paymentCode: "PAY03", status: "Aktif", headerFields: [], detailFields: [], footerFields: [] },
  { id: "BNK-004", bankCode: "PBBEMYKL", bankName: "Public Bank", fileFormat: "DELIMITED", delimiter: "|", encoding: "UTF-8", fileExtension: ".txt", hasHeader: true, hasFooter: true, accountNumberLength: 12, companyId: "MBSJ04", employerReferenceNo: "REF-MBSJ-004", paymentCode: "PAY04", status: "Aktif", headerFields: [], detailFields: [], footerFields: [] },
  { id: "BNK-005", bankCode: "HLBBMYKL", bankName: "Hong Leong Bank", fileFormat: "TXT", delimiter: "|", encoding: "UTF-8", fileExtension: ".txt", hasHeader: false, hasFooter: false, accountNumberLength: 12, companyId: "MBSJ05", employerReferenceNo: "REF-MBSJ-005", paymentCode: "PAY05", status: "Aktif", headerFields: [], detailFields: [], footerFields: [] },
];

const paymentMethodSeeds = [
  { id: "PM-001", methodCode: "EFT", methodName: "EFT", outputType: "BANK_FILE", requireTextFile: true, requireBankConfirmation: true, status: "Aktif", deliveryChannel: "SYSTEM_FILE", integrationFlow: "Sistem sendiri jana text file / MT940" },
  { id: "PM-002", methodCode: "EFT(BAUCER)", methodName: "EFT (Baucer)", outputType: "EFT", requireTextFile: false, requireBankConfirmation: false, status: "Aktif", deliveryChannel: "THIRD_PARTY_VOUCHER_API", integrationFlow: "Hantar ke third-party API baucer" },
  { id: "PM-003", methodCode: "CEK(BAUCER)", methodName: "Cek (Baucer)", outputType: "CEK", requireTextFile: false, requireBankConfirmation: false, status: "Aktif", deliveryChannel: "THIRD_PARTY_VOUCHER_API", integrationFlow: "Hantar ke third-party API baucer" },
  { id: "PM-004", methodCode: "T.TRANSFER(BAUCER)", methodName: "Telegraphic Transfer (Baucer)", outputType: "HOST_TO_HOST", requireTextFile: false, requireBankConfirmation: false, status: "Aktif", deliveryChannel: "THIRD_PARTY_VOUCHER_API", integrationFlow: "Hantar ke third-party API baucer" },
  { id: "PM-005", methodCode: "BANK-DRAFT(BAUCER)", methodName: "Bank Draft (Baucer)", outputType: "CEK", requireTextFile: false, requireBankConfirmation: false, status: "Aktif", deliveryChannel: "THIRD_PARTY_VOUCHER_API", integrationFlow: "Hantar ke third-party API baucer" },
  { id: "PM-006", methodCode: "HOST", methodName: "Host To Host", outputType: "HOST_TO_HOST", requireTextFile: true, requireBankConfirmation: true, status: "Aktif", deliveryChannel: "SYSTEM_FILE", integrationFlow: "Sistem sendiri jana text file / MT940" },
];

const salaryCodeSeeds = [
  { id: "SC-001", salaryCode: "001", salaryName: "GAJI POKOK", type: "Pendapatan", category: "Tetap", calculationType: "Fixed Amount", defaultAmount: 3500, defaultPercentage: 0, processingFeePercentage: 0, formula: "", costCenter: "120100", accountCode: "B11101", votDebit: "B11101", votCredit: "L11101", agencyCode: "", includeInNetSalary: true, includeInBankFile: true, includeInLedger: true, status: "Aktif" },
  { id: "SC-010", salaryCode: "010", salaryName: "ELAUN TETAP", type: "Pendapatan", category: "Tetap", calculationType: "Fixed Amount", defaultAmount: 500, defaultPercentage: 0, processingFeePercentage: 0, formula: "", costCenter: "120200", accountCode: "B12101", votDebit: "B12101", votCredit: "L12101", agencyCode: "", includeInNetSalary: true, includeInBankFile: true, includeInLedger: true, status: "Aktif" },
  { id: "SC-020", salaryCode: "020", salaryName: "ELAUN LEBIH MASA", type: "Pendapatan", category: "Tidak Tetap", calculationType: "Manual Entry", defaultAmount: 250, defaultPercentage: 0, processingFeePercentage: 0, formula: "", costCenter: "120700", accountCode: "B14101", votDebit: "B14101", votCredit: "L14101", agencyCode: "", includeInNetSalary: true, includeInBankFile: true, includeInLedger: true, status: "Aktif" },
  { id: "SC-EPFY", salaryCode: "EPFY", salaryName: "KWSP MAJIKAN", type: "Caruman Majikan", category: "Tetap", calculationType: "Fixed Amount", defaultAmount: 377, defaultPercentage: 0, processingFeePercentage: 0.5, formula: "", costCenter: "110300", accountCode: "B13401", votDebit: "B13401", votCredit: "L13401", agencyCode: "KWSP", includeInNetSalary: false, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-064", salaryCode: "064", salaryName: "SOCSO", type: "Potongan", category: "Tetap", calculationType: "Percentage", defaultAmount: 0, defaultPercentage: 0.5, processingFeePercentage: 0.2, formula: "basicSalary * 0.005", costCenter: "120700", accountCode: "L16401", votDebit: "B16401", votCredit: "L16401", agencyCode: "SOCSO", includeInNetSalary: true, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-065", salaryCode: "065", salaryName: "KWSP", type: "Potongan", category: "Tetap", calculationType: "Percentage", defaultAmount: 0, defaultPercentage: 11, processingFeePercentage: 0.3, formula: "basicSalary * 0.11", costCenter: "120700", accountCode: "L16501", votDebit: "B16501", votCredit: "L16501", agencyCode: "KWSP", includeInNetSalary: true, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-066", salaryCode: "066", salaryName: "LHDN", type: "Potongan", category: "Tetap", calculationType: "Percentage", defaultAmount: 0, defaultPercentage: 3, processingFeePercentage: 0.1, formula: "basicSalary * 0.03", costCenter: "120700", accountCode: "L16601", votDebit: "B16601", votCredit: "L16601", agencyCode: "LHDN", includeInNetSalary: true, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-070", salaryCode: "070", salaryName: "PTPTN", type: "Potongan", category: "Tetap", calculationType: "Fixed Amount", defaultAmount: 120, defaultPercentage: 0, processingFeePercentage: 0.15, formula: "", costCenter: "120700", accountCode: "L17001", votDebit: "B17001", votCredit: "L17001", agencyCode: "PTPTN", includeInNetSalary: true, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-080", salaryCode: "080", salaryName: "PINJAMAN PERUMAHAN", type: "Potongan", category: "Tetap", calculationType: "Fixed Amount", defaultAmount: 200, defaultPercentage: 0, processingFeePercentage: 0, formula: "", costCenter: "120700", accountCode: "L18001", votDebit: "B18001", votCredit: "L18001", agencyCode: "PINJAMAN", includeInNetSalary: true, includeInBankFile: false, includeInLedger: true, status: "Aktif" },
  { id: "SC-090", salaryCode: "090", salaryName: "BONUS", type: "Bonus", category: "Tidak Tetap", calculationType: "Manual Entry", defaultAmount: 800, defaultPercentage: 0, processingFeePercentage: 0, formula: "", costCenter: "120700", accountCode: "B19001", votDebit: "B19001", votCredit: "L19001", agencyCode: "", includeInNetSalary: true, includeInBankFile: true, includeInLedger: true, status: "Aktif" },
  { id: "SC-100", salaryCode: "100", salaryName: "GCR", type: "GCR", category: "Tidak Tetap", calculationType: "Formula", defaultAmount: 0, defaultPercentage: 0, processingFeePercentage: 0, formula: "basicSalary / 30 * gcrDays", costCenter: "120700", accountCode: "B20001", votDebit: "B20001", votCredit: "L20001", agencyCode: "", includeInNetSalary: true, includeInBankFile: true, includeInLedger: true, status: "Aktif" },
];

const agencySeeds = [
  { id: "AG-001", agencyCode: "KWSP", agencyName: "Kumpulan Wang Simpanan Pekerja", agencyType: "Caruman", agencyAccountNo: "8001001001", bankCode: "MBBEMYKL", bankName: "Maybank", paymentMethod: "EFT", supplierCode: "SUP-KWSP", accountCode: "L16501", votDebit: "B16501", votCredit: "L16501", status: "Aktif" },
  { id: "AG-002", agencyCode: "SOCSO", agencyName: "SOCSO / PERKESO", agencyType: "Caruman", agencyAccountNo: "8001001002", bankCode: "CIBBMYKL", bankName: "CIMB Bank", paymentMethod: "EFT", supplierCode: "SUP-SOCSO", accountCode: "L16401", votDebit: "B16401", votCredit: "L16401", status: "Aktif" },
  { id: "AG-003", agencyCode: "LHDN", agencyName: "Lembaga Hasil Dalam Negeri", agencyType: "Cukai", agencyAccountNo: "8001001003", bankCode: "RHBBMYKL", bankName: "RHB Bank", paymentMethod: "EFT", supplierCode: "SUP-LHDN", accountCode: "L16601", votDebit: "B16601", votCredit: "L16601", status: "Aktif" },
  { id: "AG-004", agencyCode: "PTPTN", agencyName: "Perbadanan Tabung Pendidikan Tinggi Nasional", agencyType: "Pinjaman", agencyAccountNo: "8001001004", bankCode: "MBBEMYKL", bankName: "Maybank", paymentMethod: "EFT", supplierCode: "SUP-PTPTN", accountCode: "L17001", votDebit: "B17001", votCredit: "L17001", status: "Aktif" },
  { id: "AG-005", agencyCode: "TH", agencyName: "Tabung Haji", agencyType: "Simpanan", agencyAccountNo: "8001001005", bankCode: "PBBEMYKL", bankName: "Public Bank", paymentMethod: "EFT", supplierCode: "SUP-TH", accountCode: "L17101", votDebit: "B17101", votCredit: "L17101", status: "Aktif" },
  { id: "AG-006", agencyCode: "KOPERASI", agencyName: "Koperasi Kakitangan", agencyType: "Potongan", agencyAccountNo: "8001001006", bankCode: "HLBBMYKL", bankName: "Hong Leong Bank", paymentMethod: "EFT", supplierCode: "SUP-KOP", accountCode: "L17201", votDebit: "B17201", votCredit: "L17201", status: "Aktif" },
  { id: "AG-007", agencyCode: "PINJAMAN", agencyName: "Pinjaman Perumahan", agencyType: "Pinjaman", agencyAccountNo: "8001001007", bankCode: "MBBEMYKL", bankName: "Maybank", paymentMethod: "EFT", supplierCode: "SUP-PP", accountCode: "L18001", votDebit: "B18001", votCredit: "L18001", status: "Aktif" },
];

const integrationSeeds = [
  { id: "INT-001", integrationName: "Semak Bajet API", integrationType: "Semak Bajet API", endpointUrl: "https://mock.local/budget", method: "POST", authType: "Bearer Token", headers: [{ key: "Content-Type", value: "application/json" }], requestSample: "{ batchNo: 'BATCH-001' }", responseSample: "{ status: 'Cukup' }", timeout: 30, retryCount: 3, status: "Aktif" },
  { id: "INT-002", integrationName: "Host-to-host MT940", integrationType: "Host-to-host MT940", endpointUrl: "https://mock.local/mt940", method: "GET", authType: "Basic", headers: [], requestSample: "", responseSample: "", timeout: 30, retryCount: 2, status: "Aktif" },
  { id: "INT-003", integrationName: "Text File Generation Setting", integrationType: "Text File Generation Setting", endpointUrl: "file://local-generator", method: "POST", authType: "None", headers: [], requestSample: "", responseSample: "", timeout: 15, retryCount: 1, status: "Aktif" },
];

function formatAmount(value) {
  return Number(value || 0).toFixed(2);
}

function computeBreakdownTotals(items) {
  const income = items
    .filter((item) => item.breakdownType === "INCOME")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const deduct = items
    .filter((item) => item.breakdownType === "DEDUCT")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const net = income - deduct;

  return {
    subIncomeTotal: formatAmount(income),
    subDeductTotal: formatAmount(deduct),
    subNetTotal: formatAmount(net),
  };
}

function createBreakdownRecord({
  id,
  staffIdentificationNumber,
  staffName,
  staffNumber,
  accountNumber,
  bankCode,
  departmentCode,
  breakdownItems,
}) {
  return {
    id,
    staffIdentificationNumber,
    staffName,
    staffNumber,
    ...computeBreakdownTotals(breakdownItems),
    accountNumber,
    bankCode,
    departmentCode,
    monthlySalaryBreakdownList: breakdownItems.map((item) => ({
      amount: formatAmount(item.amount),
      breakdownType: item.breakdownType,
      costCentreCode: item.costCentreCode,
      debitCreditType: item.debitCreditType,
      description: item.description,
      votCode: item.votCode,
    })),
  };
}

const employeeNames = [
  "SAIDATULAMIAH BT SHAIRON",
  "NUR AISYAH BINTI AZMAN",
  "MOHD FIRDAUS BIN SALLEH",
  "SITI NURUL IZZAH BINTI HALIM",
  "AZLAN BIN RASHID",
  "NORAINI BINTI OTHMAN",
  "MUHAMMAD AMIRUL HAKIM",
  "NURUL SYAZWANI BINTI ZAKARIA",
  "FAIZAL BIN JOHARI",
  "SITI HASANAH BINTI SALIM",
  "MUHAMMAD HAZIQ BIN RIDZUAN",
  "NORFAZILA BINTI ISMAIL",
  "WAN MOHD AMIN BIN WAN YUSOF",
  "NURUL HUDA BINTI MAT ISA",
  "MOHAMMAD DANIAL BIN ROSLI",
  "SITI ZUBAIDAH BINTI KAMARUL",
  "MOHD SYAHMI BIN SHAFIE",
  "NUR ADIBAH BINTI SUHAIMI",
  "FAIZAH BINTI MOHD NOR",
  "AHMAD FARID BIN RAZAK",
];

const employeeStatusCycle = ["Aktif", "Aktif", "Aktif", "Aktif", "Aktif", "Tidak Aktif", "Aktif", "Aktif", "Bersara", "Tamat Kontrak"];

const employeeSeeds = employeeNames.map((name, index) => {
  const department = departmentCatalog[index % departmentCatalog.length];
  const bank = bankSeeds[index % bankSeeds.length];
  const basicSalary = 2800 + index * 180;

  return {
    id: `EMP-${String(index + 1).padStart(3, "0")}`,
    employeeNo: String(95 + index).padStart(4, "0"),
    icNo: `8612264352${String(72 + index).padStart(2, "0")}`,
    name,
    department: department.name,
    division: `Bahagian ${String.fromCharCode(65 + (index % 5))}`,
    position: ["Pegawai Tadbir", "Pembantu Tadbir", "Penolong Akauntan", "Pembantu Kewangan", "Jurutera"][index % 5],
    grade: ["N29", "N32", "W29", "W32", "J41"][index % 5],
    appointmentDate: `20${10 + (index % 10)}-${String((index % 12) + 1).padStart(2, "0")}-15`,
    status: employeeStatusCycle[index % employeeStatusCycle.length],
    paymentMethod: index % 7 === 0 ? "CEK" : "EFT",
    bankName: bank.bankName,
    bankCode: bank.bankCode,
    bankAccountNo: index % 7 === 0 ? "" : `112464090${String(200 + index).padStart(3, "0")}`,
    email: `pegawai${index + 1}@mbsj.gov.my`,
    phone: `012-88${String(1000 + index).slice(-4)}`,
    costCenter: String(120100 + (index % 6) * 100),
    defaultAccountCode: `L13${String(index % 9).padStart(2, "0")}01`,
    defaultVot: `B14${String(index % 9).padStart(2, "0")}01`,
    basicSalary,
  };
});

const salaryBreakdownSeeds = [
  createBreakdownRecord({
    id: "SBD-001",
    staffIdentificationNumber: employeeSeeds[0].icNo,
    staffName: employeeSeeds[0].name,
    staffNumber: employeeSeeds[0].employeeNo,
    accountNumber: "112464090212",
    bankCode: "MBBEMYKL",
    departmentCode: "PPB",
    breakdownItems: [
      { amount: 509.66, breakdownType: "INCOME", costCentreCode: "120700", debitCreditType: "CR", description: "ELAUN LEBIH MASA", votCode: "B14101" },
      { amount: 48.32, breakdownType: "DEDUCT", costCentreCode: "120700", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 461.34, breakdownType: "PAYABLE", costCentreCode: "120700", debitCreditType: "DR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-002",
    staffIdentificationNumber: employeeSeeds[0].icNo,
    staffName: employeeSeeds[0].name,
    staffNumber: employeeSeeds[0].employeeNo,
    accountNumber: "112464090212",
    bankCode: "MBBEMYKL",
    departmentCode: "PJ",
    breakdownItems: [
      { amount: 235.09, breakdownType: "INCOME", costCentreCode: "120700", debitCreditType: "DR", description: "ELAUN LEBIH MASA", votCode: "B14101" },
      { amount: 20.50, breakdownType: "DEDUCT", costCentreCode: "120700", debitCreditType: "CR", description: "SOCSO", votCode: "L16401" },
      { amount: 214.59, breakdownType: "PAYABLE", costCentreCode: "120700", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-003",
    staffIdentificationNumber: employeeSeeds[1].icNo,
    staffName: employeeSeeds[1].name,
    staffNumber: employeeSeeds[1].employeeNo,
    accountNumber: "112464090213",
    bankCode: "CIBBMYKL",
    departmentCode: "PPB",
    breakdownItems: [
      { amount: 274.57, breakdownType: "INCOME", costCentreCode: "120500", debitCreditType: "DR", description: "ELAUN LEBIH MASA", votCode: "B14101" },
      { amount: 25.00, breakdownType: "DEDUCT", costCentreCode: "120500", debitCreditType: "CR", description: "LHDN", votCode: "L16601" },
      { amount: 249.57, breakdownType: "PAYABLE", costCentreCode: "120500", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-004",
    staffIdentificationNumber: employeeSeeds[2].icNo,
    staffName: employeeSeeds[2].name,
    staffNumber: employeeSeeds[2].employeeNo,
    accountNumber: "112464090214",
    bankCode: "RHBBMYKL",
    departmentCode: "JKT",
    breakdownItems: [
      { amount: 3200.0, breakdownType: "INCOME", costCentreCode: "120100", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 520.0, breakdownType: "INCOME", costCentreCode: "120100", debitCreditType: "DR", description: "ELAUN TETAP", votCode: "B12101" },
      { amount: 352.0, breakdownType: "DEDUCT", costCentreCode: "120100", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 110.0, breakdownType: "DEDUCT", costCentreCode: "120100", debitCreditType: "CR", description: "LHDN", votCode: "L16601" },
      { amount: 3258.0, breakdownType: "PAYABLE", costCentreCode: "120100", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-005",
    staffIdentificationNumber: employeeSeeds[3].icNo,
    staffName: employeeSeeds[3].name,
    staffNumber: employeeSeeds[3].employeeNo,
    accountNumber: "112464090215",
    bankCode: "PBBEMYKL",
    departmentCode: "JPR",
    breakdownItems: [
      { amount: 3550.0, breakdownType: "INCOME", costCentreCode: "120200", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 400.0, breakdownType: "INCOME", costCentreCode: "120200", debitCreditType: "DR", description: "ELAUN TETAP", votCode: "B12101" },
      { amount: 390.5, breakdownType: "DEDUCT", costCentreCode: "120200", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 95.2, breakdownType: "DEDUCT", costCentreCode: "120200", debitCreditType: "CR", description: "SOCSO", votCode: "L16401" },
      { amount: 3464.3, breakdownType: "PAYABLE", costCentreCode: "120200", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-006",
    staffIdentificationNumber: employeeSeeds[4].icNo,
    staffName: employeeSeeds[4].name,
    staffNumber: employeeSeeds[4].employeeNo,
    accountNumber: "112464090216",
    bankCode: "HLBBMYKL",
    departmentCode: "JPG",
    breakdownItems: [
      { amount: 3680.0, breakdownType: "INCOME", costCentreCode: "120300", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 280.0, breakdownType: "INCOME", costCentreCode: "120300", debitCreditType: "DR", description: "ELAUN LEBIH MASA", votCode: "B14101" },
      { amount: 404.8, breakdownType: "DEDUCT", costCentreCode: "120300", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 120.0, breakdownType: "DEDUCT", costCentreCode: "120300", debitCreditType: "CR", description: "PTPTN", votCode: "L17001" },
      { amount: 3435.2, breakdownType: "PAYABLE", costCentreCode: "120300", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-007",
    staffIdentificationNumber: employeeSeeds[5].icNo,
    staffName: employeeSeeds[5].name,
    staffNumber: employeeSeeds[5].employeeNo,
    accountNumber: "112464090217",
    bankCode: "MBBEMYKL",
    departmentCode: "JKP",
    breakdownItems: [
      { amount: 4100.0, breakdownType: "INCOME", costCentreCode: "120400", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 450.0, breakdownType: "INCOME", costCentreCode: "120400", debitCreditType: "DR", description: "ELAUN TETAP", votCode: "B12101" },
      { amount: 451.0, breakdownType: "DEDUCT", costCentreCode: "120400", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 120.0, breakdownType: "DEDUCT", costCentreCode: "120400", debitCreditType: "CR", description: "LHDN", votCode: "L16601" },
      { amount: 3979.0, breakdownType: "PAYABLE", costCentreCode: "120400", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-008",
    staffIdentificationNumber: employeeSeeds[6].icNo,
    staffName: employeeSeeds[6].name,
    staffNumber: employeeSeeds[6].employeeNo,
    accountNumber: "112464090218",
    bankCode: "CIBBMYKL",
    departmentCode: "JKEW",
    breakdownItems: [
      { amount: 4450.0, breakdownType: "INCOME", costCentreCode: "120500", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 500.0, breakdownType: "INCOME", costCentreCode: "120500", debitCreditType: "DR", description: "ELAUN TETAP", votCode: "B12101" },
      { amount: 489.5, breakdownType: "DEDUCT", costCentreCode: "120500", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 150.0, breakdownType: "DEDUCT", costCentreCode: "120500", debitCreditType: "CR", description: "LHDN", votCode: "L16601" },
      { amount: 4310.5, breakdownType: "PAYABLE", costCentreCode: "120500", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-009",
    staffIdentificationNumber: employeeSeeds[7].icNo,
    staffName: employeeSeeds[7].name,
    staffNumber: employeeSeeds[7].employeeNo,
    accountNumber: "112464090219",
    bankCode: "RHBBMYKL",
    departmentCode: "JKT",
    breakdownItems: [
      { amount: 4700.0, breakdownType: "INCOME", costCentreCode: "120600", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 650.0, breakdownType: "INCOME", costCentreCode: "120600", debitCreditType: "DR", description: "BONUS", votCode: "B19001" },
      { amount: 517.0, breakdownType: "DEDUCT", costCentreCode: "120600", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 180.0, breakdownType: "DEDUCT", costCentreCode: "120600", debitCreditType: "CR", description: "PINJAMAN PERUMAHAN", votCode: "L18001" },
      { amount: 4653.0, breakdownType: "PAYABLE", costCentreCode: "120600", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
  createBreakdownRecord({
    id: "SBD-010",
    staffIdentificationNumber: employeeSeeds[8].icNo,
    staffName: employeeSeeds[8].name,
    staffNumber: employeeSeeds[8].employeeNo,
    accountNumber: "112464090220",
    bankCode: "PBBEMYKL",
    departmentCode: "JPR",
    breakdownItems: [
      { amount: 5000.0, breakdownType: "INCOME", costCentreCode: "120700", debitCreditType: "DR", description: "GAJI POKOK", votCode: "B11101" },
      { amount: 320.0, breakdownType: "INCOME", costCentreCode: "120700", debitCreditType: "DR", description: "ELAUN LEBIH MASA", votCode: "B14101" },
      { amount: 585.2, breakdownType: "DEDUCT", costCentreCode: "120700", debitCreditType: "CR", description: "KWSP", votCode: "L16501" },
      { amount: 190.0, breakdownType: "DEDUCT", costCentreCode: "120700", debitCreditType: "CR", description: "LHDN", votCode: "L16601" },
      { amount: 4544.8, breakdownType: "PAYABLE", costCentreCode: "120700", debitCreditType: "CR", description: "Net", votCode: "L13101" },
    ],
  }),
];

function sumBreakdown(records, field) {
  return records.reduce((sum, record) => sum + Number(record[field] || 0), 0);
}

function buildAgencyPayments(batchNo, month, year, records) {
  const mapping = {
    L16501: { agencyCode: "KWSP", agencyName: "Kumpulan Wang Simpanan Pekerja" },
    L16401: { agencyCode: "SOCSO", agencyName: "SOCSO / PERKESO" },
    L16601: { agencyCode: "LHDN", agencyName: "Lembaga Hasil Dalam Negeri" },
    L17001: { agencyCode: "PTPTN", agencyName: "PTPTN" },
    L18001: { agencyCode: "PINJAMAN", agencyName: "Pinjaman Perumahan" },
  };

  const bucket = {};
  records.forEach((record) => {
    record.monthlySalaryBreakdownList
      .filter((item) => item.breakdownType === "DEDUCT")
      .forEach((item) => {
        const agency = mapping[item.votCode] || { agencyCode: "LAIN", agencyName: "Agensi Lain" };
        const key = agency.agencyCode;
        bucket[key] = bucket[key] || {
          batchNo,
          month,
          year,
          agencyCode: agency.agencyCode,
          agencyName: agency.agencyName,
          totalEmployee: 0,
          employeeContribution: 0,
          employerContribution: 0,
          totalAmount: 0,
          status: "Pending",
          voucherNo: "",
        };
        bucket[key].employeeContribution += Number(item.amount || 0);
        bucket[key].totalAmount += Number(item.amount || 0);
        bucket[key].totalEmployee += 1;
      });
  });

  return Object.values(bucket).map((item) => ({
    ...item,
    employeeContribution: Number(item.employeeContribution.toFixed(2)),
    totalAmount: Number(item.totalAmount.toFixed(2)),
  }));
}

function buildBatch(id, batchNo, batchType, month, year, department, records, status) {
  const totalGross = sumBreakdown(records, "subIncomeTotal");
  const totalDeduction = sumBreakdown(records, "subDeductTotal");
  const totalNet = sumBreakdown(records, "subNetTotal");

  return {
    id,
    batchNo,
    batchType,
    month,
    year,
    processDate: `${year}-${String(month).padStart(2, "0")}-25`,
    department,
    description: `${batchType} bagi ${department}`,
    status,
    employees: records.map((record) => ({
      staffNumber: record.staffNumber,
      staffName: record.staffName,
      departmentCode: record.departmentCode,
      accountNumber: record.accountNumber,
      bankCode: record.bankCode,
      netAmount: record.subNetTotal,
    })),
    earnings: records.flatMap((record) =>
      record.monthlySalaryBreakdownList.filter((item) => item.breakdownType === "INCOME").map((item) => ({
        staffNumber: record.staffNumber,
        description: item.description,
        amount: item.amount,
      })),
    ),
    deductions: records.flatMap((record) =>
      record.monthlySalaryBreakdownList.filter((item) => item.breakdownType === "DEDUCT").map((item) => ({
        staffNumber: record.staffNumber,
        description: item.description,
        amount: item.amount,
      })),
    ),
    employerContributions: [],
    agencyPayments: buildAgencyPayments(batchNo, month, year, records),
    salaryBreakdownList: records,
    totalGross: Number(totalGross.toFixed(2)),
    totalDeduction: Number(totalDeduction.toFixed(2)),
    totalNet: Number(totalNet.toFixed(2)),
    createdAt: `${year}-${String(month).padStart(2, "0")}-24T08:00:00`,
    updatedAt: `${year}-${String(month).padStart(2, "0")}-25T10:00:00`,
    budgetCheckResult: totalNet < 1000000 ? "Cukup" : "Tidak Cukup",
  };
}

const payrollBatches = [
  buildBatch("BAT-001", "SAL-202604-0001", "MONTHLY_SALARY", 4, 2026, "Semua Jabatan", salaryBreakdownSeeds.slice(0, 4), "Pending Verification"),
  buildBatch("BAT-002", "SAL-202603-0001", "MONTHLY_SALARY", 3, 2026, "Jabatan Kewangan", salaryBreakdownSeeds.slice(4, 7), "Verified"),
  buildBatch("BAT-003", "SAL-202602-0001", "MONTHLY_SALARY", 2, 2026, "Jabatan Kejuruteraan", salaryBreakdownSeeds.slice(7, 10), "Completed"),
  {
    ...buildBatch("BAT-004", "BON-202604-0001", "BONUS", 4, 2026, "Semua Jabatan", salaryBreakdownSeeds.slice(0, 2), "Draft"),
    paymentCategory: "Bonus",
    referenceMonth: 3,
    referenceYear: 2026,
  },
  {
    ...buildBatch("BAT-005", "CLM-202604-0001", "CLAIM", 4, 2026, "Jabatan Khidmat Pengurusan", salaryBreakdownSeeds.slice(2, 4), "Generated"),
    paymentCategory: "Tuntutan Perjalanan",
    referenceMonth: 3,
    referenceYear: 2026,
  },
  {
    ...buildBatch("BAT-006", "GCR-202612-0001", "GCR", 12, 2026, "Semua Jabatan", salaryBreakdownSeeds.slice(4, 6), "Draft"),
    gcrItems: employeeSeeds.slice(0, 5).map((employee, index) => ({
      employeeId: employee.id,
      employeeNo: employee.employeeNo,
      employeeName: employee.name,
      basicSalary: employee.basicSalary,
      gcrDays: 10 + index,
      formula: "basicSalary / 30 * gcrDays",
      amount: Number(((employee.basicSalary / 30) * (10 + index)).toFixed(2)),
      liabilityAccountCode: "L20001",
      votDebit: "B20001",
      votCredit: "L20001",
      status: "Draft",
    })),
  },
];

const voucherSeeds = Array.from({ length: 5 }, (_, index) => ({
  id: `VCR-${String(index + 1).padStart(3, "0")}`,
  voucherNo: `VCR-20260${(index % 4) + 1}-000${index + 1}`,
  batchNo: payrollBatches[index % payrollBatches.length].batchNo,
  batchType: payrollBatches[index % payrollBatches.length].batchType,
  amount: Number((15000 + index * 3200).toFixed(2)),
  status: index % 2 === 0 ? "Generated" : "Posted",
  createdAt: `2026-0${(index % 4) + 1}-26T10:00:00`,
}));

const ledgerSeeds = Array.from({ length: 10 }, (_, index) => {
  const baseRecord = salaryBreakdownSeeds[index % salaryBreakdownSeeds.length];
  const baseItem = baseRecord.monthlySalaryBreakdownList[index % baseRecord.monthlySalaryBreakdownList.length];
  const debit = baseItem.debitCreditType === "DR" ? Number(baseItem.amount) : 0;
  const credit = baseItem.debitCreditType === "CR" ? Number(baseItem.amount) : 0;
  return {
    id: `LDG-${String(index + 1).padStart(3, "0")}`,
    batchNo: payrollBatches[index % 3].batchNo,
    costCentreCode: baseItem.costCentreCode,
    votCode: baseItem.votCode,
    description: baseItem.description,
    debit: debit.toFixed(2),
    credit: credit.toFixed(2),
    balance: (debit - credit).toFixed(2),
    status: debit === credit ? "Balanced" : "Not Balanced",
    createdAt: `2026-04-${String(10 + index).padStart(2, "0")}T10:00:00`,
  };
});

const mt940Seeds = Array.from({ length: 10 }, (_, index) => ({
  id: `MT940-${String(index + 1).padStart(3, "0")}`,
  transactionDate: `2026-04-${String(10 + index).padStart(2, "0")}`,
  accountNo: `8800${String(100000 + index).slice(-6)}`,
  amount: Number((1800 + index * 250.25).toFixed(2)),
  batchNo: payrollBatches[index % 3].batchNo,
  reference: `MT940-REF-${index + 1}`,
  status: index % 3 === 0 ? "Matched" : "Unmatched",
}));

const overtimeApplicationSeeds = employeeSeeds.slice(0, 8).map((employee, index) => {
  const hours = 4 + (index % 5) * 1.5;
  const rate = Number((employee.basicSalary / 26 / 8 * 1.5).toFixed(2));
  const amount = Number((hours * rate).toFixed(2));

  return {
    id: `OT-${String(index + 1).padStart(3, "0")}`,
    applicationNo: `OT-202604-${String(index + 1).padStart(4, "0")}`,
    month: 4,
    year: 2026,
    employeeId: employee.id,
    staffNumber: employee.employeeNo,
    staffName: employee.name,
    departmentCode: employee.department,
    otDate: `2026-04-${String(8 + index).padStart(2, "0")}`,
    hours,
    rate,
    amount,
    salaryCode: "020",
    description: "ELAUN LEBIH MASA",
    costCentreCode: employee.costCenter,
    votCode: "B14101",
    status: index % 4 === 0 ? "Pending" : "Approved",
  };
});

const auditTrailSeeds = Array.from({ length: 20 }, (_, index) => ({
  id: `AUD-${String(index + 1).padStart(3, "0")}`,
  action: index % 3 === 0 ? "CREATE" : index % 3 === 1 ? "UPDATE" : "VERIFY",
  module: ["Dashboard", "Pekerja", "Kod Gaji", "Salary Breakdown", "Batch Gaji"][index % 5],
  description: `Aktiviti demo payroll #${index + 1}`,
  oldValue: index % 2 === 0 ? "" : JSON.stringify({ status: "Draft" }),
  newValue: JSON.stringify({ status: index % 2 === 0 ? "Aktif" : "Verified" }),
  createdAt: `2026-04-${String((index % 28) + 1).padStart(2, "0")}T0${index % 9}:00:00`,
}));

const roleSeeds = [
  { id: "ROL-001", roleName: "Admin Payroll", permissions: { view: true, create: true, edit: true, delete: true, verify: true, approve: true, generateVoucher: true, generateTextFile: true, postLedger: true } },
  { id: "ROL-002", roleName: "Payroll Officer", permissions: { view: true, create: true, edit: true, delete: false, verify: false, approve: false, generateVoucher: false, generateTextFile: false, postLedger: false } },
  { id: "ROL-003", roleName: "Payroll Verifier", permissions: { view: true, create: false, edit: false, delete: false, verify: true, approve: true, generateVoucher: false, generateTextFile: false, postLedger: false } },
  { id: "ROL-004", roleName: "Finance Officer", permissions: { view: true, create: false, edit: false, delete: false, verify: false, approve: false, generateVoucher: true, generateTextFile: true, postLedger: true } },
  { id: "ROL-005", roleName: "Approver", permissions: { view: true, create: false, edit: false, delete: false, verify: true, approve: true, generateVoucher: true, generateTextFile: true, postLedger: true } },
  { id: "ROL-006", roleName: "Viewer / Auditor", permissions: { view: true, create: false, edit: false, delete: false, verify: false, approve: false, generateVoucher: false, generateTextFile: false, postLedger: false } },
];

const systemParameterSeeds = [
  { id: "PRM-001", key: "currentPayrollYear", label: "Current payroll year", value: "2026" },
  { id: "PRM-002", key: "defaultBank", label: "Default bank", value: "MBBEMYKL" },
  { id: "PRM-003", key: "defaultPaymentMethod", label: "Default payment method", value: "EFT" },
  { id: "PRM-004", key: "enableMT940", label: "Enable MT940", value: true },
  { id: "PRM-005", key: "enableBudgetCheck", label: "Enable Budget Check", value: true },
  { id: "PRM-006", key: "enableVoucherIntegration", label: "Enable Voucher Integration", value: true },
  { id: "PRM-007", key: "enableLedgerPosting", label: "Enable Ledger Posting", value: true },
  { id: "PRM-008", key: "salaryDecimalPlaces", label: "Salary decimal places", value: 2 },
  { id: "PRM-009", key: "companyName", label: "Company name", value: "Majlis Bandaraya Subang Jaya" },
  { id: "PRM-010", key: "employerReferenceNumber", label: "Employer reference number", value: "MBSJ-PAY-2026" },
  { id: "PRM-011", key: "appointmentTypes", label: "Appointment types", value: ["Ahli Majlis", "Kontrak CFS", "Kontrak COS", "Intern", "MySTEP"] },
  { id: "PRM-012", key: "employeeStatuses", label: "Employee statuses", value: ["Aktif", "Tidak Aktif", "Bersara", "Tamat Kontrak"] },
];

export const payrollSeedData = {
  payroll_employees: employeeSeeds,
  payroll_salary_codes: salaryCodeSeeds,
  payroll_payment_methods: paymentMethodSeeds,
  payroll_banks: bankSeeds,
  payroll_integrations: integrationSeeds,
  payroll_agencies: agencySeeds,
  payroll_batches: payrollBatches,
  payroll_monthly_salary_breakdowns: salaryBreakdownSeeds,
  payroll_vouchers: voucherSeeds,
  payroll_ledgers: ledgerSeeds,
  payroll_mt940: mt940Seeds,
  payroll_ot_applications: overtimeApplicationSeeds,
  payroll_audit_trails: auditTrailSeeds,
  payroll_roles: roleSeeds,
  payroll_system_parameters: systemParameterSeeds,
};
