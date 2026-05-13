const currencyFormatter = new Intl.NumberFormat("ms-MY", {
  style: "currency",
  currency: "MYR",
  minimumFractionDigits: 2,
});

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

export function formatNumber(value, digits = 2) {
  return Number(value || 0).toFixed(digits);
}

export function roundCurrency(value) {
  return Number(Number(value || 0).toFixed(2));
}

export function safeJsonParse(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function computeSalaryBreakdownTotals(items = []) {
  const income = items
    .filter((item) => item.breakdownType === "INCOME")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const deduct = items
    .filter((item) => item.breakdownType === "DEDUCT")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return {
    subIncomeTotal: formatNumber(income),
    subDeductTotal: formatNumber(deduct),
    subNetTotal: formatNumber(income - deduct),
  };
}

export function calculateSalaryCodeAmount(codeConfig = {}, context = {}) {
  const basicSalary = Number(context.basicSalary || context.gajiPokok || 0);
  const defaultAmount = Number(codeConfig.defaultAmount || 0);
  const defaultPercentage = Number(codeConfig.defaultPercentage || 0);
  const calculationType = String(codeConfig.calculationType || "Manual Entry");
  const formula = String(codeConfig.formula || "").trim();

  if (calculationType === "Fixed Amount") {
    return roundCurrency(defaultAmount);
  }

  if (calculationType === "Percentage") {
    return roundCurrency((basicSalary * defaultPercentage) / 100);
  }

  if (calculationType === "Formula" && formula) {
    const gcrDays = Number(context.gcrDays || 0);
    const scope = {
      basicSalary,
      gajiPokok: basicSalary,
      defaultAmount,
      defaultPercentage,
      gcrDays,
    };
    const sanitized = formula.replace(/[^0-9a-zA-Z_+\-*/().\s]/g, "");
    try {
      const result = Function(
        "scope",
        `with (scope) { return ${sanitized}; }`,
      )(scope);
      return roundCurrency(result);
    } catch {
      return roundCurrency(defaultAmount);
    }
  }

  return roundCurrency(defaultAmount || context.currentAmount || 0);
}

export function flattenBreakdownRecords(records = []) {
  return records.flatMap((record) =>
    (record.monthlySalaryBreakdownList || []).map((item, index) => ({
      id: `${record.id || record.staffNumber}-${index}`,
      parentId: record.id,
      staffNumber: record.staffNumber,
      staffName: record.staffName,
      staffIdentificationNumber: record.staffIdentificationNumber,
      departmentCode: record.departmentCode,
      bankCode: record.bankCode,
      accountNumber: record.accountNumber,
      amount: Number(item.amount || 0),
      breakdownType: item.breakdownType,
      costCentreCode: item.costCentreCode,
      debitCreditType: item.debitCreditType,
      description: item.description,
      votCode: item.votCode,
    })),
  );
}

export function groupSalaryBreakdownByStaff(records = []) {
  const flattened = flattenBreakdownRecords(records);
  const grouped = records.reduce((acc, record) => {
    const key = record.staffNumber;
    if (!acc[key]) {
      acc[key] = {
        id: key,
        staffNumber: record.staffNumber,
        staffName: record.staffName,
        staffIdentificationNumber: record.staffIdentificationNumber,
        totalIncome: 0,
        totalDeduction: 0,
        totalNet: 0,
        departments: new Set(),
        costCentres: new Set(),
        breakdownItems: 0,
      };
    }

    acc[key].totalIncome += Number(record.subIncomeTotal || 0);
    acc[key].totalDeduction += Number(record.subDeductTotal || 0);
    acc[key].totalNet += Number(record.subNetTotal || 0);
    acc[key].departments.add(record.departmentCode);
    (record.monthlySalaryBreakdownList || []).forEach((item) => acc[key].costCentres.add(item.costCentreCode));
    return acc;
  }, {});

  return Object.values(grouped).map((item) => ({
    ...item,
    totalIncome: Number(item.totalIncome.toFixed(2)),
    totalDeduction: Number(item.totalDeduction.toFixed(2)),
    totalNet: Number(item.totalNet.toFixed(2)),
    numberOfDepartments: item.departments.size,
    numberOfCostCentres: item.costCentres.size,
    numberOfBreakdownItems: flattened.filter((row) => row.staffNumber === item.staffNumber).length,
  }));
}

export function buildLedgerSummary(records = []) {
  const grouped = flattenBreakdownRecords(records).reduce((acc, item) => {
    const key = [item.costCentreCode, item.votCode, item.debitCreditType, item.breakdownType, item.description].join("|");
    if (!acc[key]) {
      acc[key] = {
        id: key,
        costCentreCode: item.costCentreCode,
        votCode: item.votCode,
        description: item.description,
        debitCreditType: item.debitCreditType,
        breakdownType: item.breakdownType,
        totalDebit: 0,
        totalCredit: 0,
      };
    }
    if (item.debitCreditType === "DR") {
      acc[key].totalDebit += Number(item.amount || 0);
    } else {
      acc[key].totalCredit += Number(item.amount || 0);
    }
    return acc;
  }, {});

  const rows = Object.values(grouped).map((item) => ({
    ...item,
    totalDebit: Number(item.totalDebit.toFixed(2)),
    totalCredit: Number(item.totalCredit.toFixed(2)),
    balance: Number((item.totalDebit - item.totalCredit).toFixed(2)),
    status: Math.abs(item.totalDebit - item.totalCredit) < 0.0001 ? "Balanced" : "Not Balanced",
  }));

  const totalDebit = rows.reduce((sum, row) => sum + row.totalDebit, 0);
  const totalCredit = rows.reduce((sum, row) => sum + row.totalCredit, 0);

  return {
    rows,
    totalDebit: Number(totalDebit.toFixed(2)),
    totalCredit: Number(totalCredit.toFixed(2)),
    status: Math.abs(totalDebit - totalCredit) < 0.0001 ? "Balanced" : "Not Balanced",
  };
}

export function getUniqueValues(records = [], selector) {
  return Array.from(
    new Set(
      records
        .map(selector)
        .filter(Boolean),
    ),
  ).sort((a, b) => String(a).localeCompare(String(b)));
}

export function downloadTextFile(filename, content, type = "application/json;charset=utf-8;") {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.URL.revokeObjectURL(url);
}

export function validateSalaryBreakdownImport(payload) {
  if (!Array.isArray(payload)) {
    return "JSON mesti dalam format array.";
  }

  const requiredParentFields = [
    "staffIdentificationNumber",
    "staffName",
    "staffNumber",
    "subDeductTotal",
    "subIncomeTotal",
    "subNetTotal",
    "accountNumber",
    "bankCode",
    "departmentCode",
    "monthlySalaryBreakdownList",
  ];

  const requiredChildFields = ["amount", "breakdownType", "costCentreCode", "debitCreditType", "description", "votCode"];

  for (const record of payload) {
    const missingParent = requiredParentFields.find((field) => !(field in record));
    if (missingParent) {
      return `Field wajib tiada: ${missingParent}`;
    }
    if (!Array.isArray(record.monthlySalaryBreakdownList) || !record.monthlySalaryBreakdownList.length) {
      return `monthlySalaryBreakdownList mesti mengandungi sekurang-kurangnya satu item untuk staff ${record.staffNumber || "-"}.`;
    }
    for (const item of record.monthlySalaryBreakdownList) {
      const missingChild = requiredChildFields.find((field) => !(field in item));
      if (missingChild) {
        return `Field breakdown wajib tiada: ${missingChild}`;
      }
    }
  }

  return "";
}
