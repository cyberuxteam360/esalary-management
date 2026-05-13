import { payrollSeedData } from "@/data/payrollSeedData";

export const PAYROLL_STORAGE_KEYS = [
  "payroll_employees",
  "payroll_salary_codes",
  "payroll_payment_methods",
  "payroll_banks",
  "payroll_integrations",
  "payroll_agencies",
  "payroll_batches",
  "payroll_monthly_salary_breakdowns",
  "payroll_vouchers",
  "payroll_ledgers",
  "payroll_mt940",
  "payroll_ot_applications",
  "payroll_audit_trails",
  "payroll_roles",
  "payroll_system_parameters",
];

function canUseStorage() {
  return typeof window !== "undefined" && window.localStorage;
}

function parseValue(key) {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeValue(key, value) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function mergeMissingSeedRecords(existing = [], seed = []) {
  const current = Array.isArray(existing) ? existing : [];
  const next = [...current];

  seed.forEach((seedItem) => {
    const exists = current.some(
      (item) =>
        String(item.id || "") === String(seedItem.id || "") ||
        (item.salaryCode && seedItem.salaryCode && String(item.salaryCode) === String(seedItem.salaryCode)),
    );
    if (!exists) {
      next.push(seedItem);
    }
  });

  return next;
}

export function generateId(prefix = "PAY") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export function addAuditTrail(action, module, description, oldValue = "", newValue = "") {
  const trails = parseValue("payroll_audit_trails");
  const nextTrail = {
    id: generateId("AUD"),
    action,
    module,
    description,
    oldValue: typeof oldValue === "string" ? oldValue : JSON.stringify(oldValue),
    newValue: typeof newValue === "string" ? newValue : JSON.stringify(newValue),
    createdAt: new Date().toISOString(),
  };
  writeValue("payroll_audit_trails", [nextTrail, ...trails]);
  return nextTrail;
}

export function getAll(key) {
  return parseValue(key);
}

export function getById(key, id) {
  return parseValue(key).find((item) => String(item.id) === String(id)) || null;
}

export function create(key, data) {
  const records = parseValue(key);
  const nextRecord = {
    id: data.id || generateId(key.replace("payroll_", "").slice(0, 3).toUpperCase()),
    ...data,
  };
  writeValue(key, [nextRecord, ...records]);
  addAuditTrail("CREATE", key, `Rekod baharu dicipta dalam ${key}.`, "", nextRecord);
  return nextRecord;
}

export function update(key, id, data) {
  const records = parseValue(key);
  const target = records.find((item) => String(item.id) === String(id));
  if (!target) return null;

  const updatedRecord = { ...target, ...data, id: target.id };
  writeValue(
    key,
    records.map((item) => (String(item.id) === String(id) ? updatedRecord : item)),
  );
  addAuditTrail("UPDATE", key, `Rekod ${id} dikemaskini dalam ${key}.`, target, updatedRecord);
  return updatedRecord;
}

export function remove(key, id) {
  const records = parseValue(key);
  const target = records.find((item) => String(item.id) === String(id));
  writeValue(
    key,
    records.filter((item) => String(item.id) !== String(id)),
  );
  addAuditTrail("DELETE", key, `Rekod ${id} dipadam dari ${key}.`, target || "", "");
  return target || null;
}

export function seedIfEmpty() {
  if (!canUseStorage()) return;

  PAYROLL_STORAGE_KEYS.forEach((key) => {
    const current = parseValue(key);
    if (!current.length) {
      writeValue(key, payrollSeedData[key] || []);
      return;
    }

    if (key === "payroll_salary_codes") {
      const merged = mergeMissingSeedRecords(current, payrollSeedData[key] || []);
      if (merged.length !== current.length) {
        writeValue(key, merged);
      }
    }
  });
}

export function clearPayrollData() {
  if (!canUseStorage()) return;
  PAYROLL_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
}

export function resetDemoData() {
  clearPayrollData();
  seedIfEmpty();
  addAuditTrail("RESET", "Demo Data", "Demo data payroll telah direset.", "", "Seed data dimuatkan semula.");
}

export function getIntegrationReferenceData() {
  const integrations = parseValue("payroll_integrations").filter((item) => item.status === "Aktif");
  const agencies = parseValue("payroll_agencies").filter((item) => item.status === "Aktif");
  const salaryCodes = parseValue("payroll_salary_codes").filter((item) => item.status === "Aktif");
  const breakdowns = parseValue("payroll_monthly_salary_breakdowns");
  const systemParameters = parseValue("payroll_system_parameters");
  const appointmentTypesParameter = systemParameters.find((item) => item.key === "appointmentTypes");
  const employeeStatusesParameter = systemParameters.find((item) => item.key === "employeeStatuses");
  const appointmentTypes = Array.isArray(appointmentTypesParameter?.value)
    ? appointmentTypesParameter.value
    : ["Ahli Majlis", "Kontrak CFS", "Kontrak COS", "Intern", "MySTEP"];
  const employeeStatuses = Array.isArray(employeeStatusesParameter?.value)
    ? employeeStatusesParameter.value
    : ["Aktif", "Tidak Aktif", "Bersara", "Tamat Kontrak"];

  const costCenters = Array.from(
    new Set(
      [
        ...salaryCodes.map((item) => item.costCenter),
        ...breakdowns.flatMap((record) => (record.monthlySalaryBreakdownList || []).map((item) => item.costCentreCode)),
      ].filter(Boolean),
    ),
  )
    .sort((a, b) => String(a).localeCompare(String(b)))
    .map((value) => ({ label: `${value} - Mock API Integrasi`, value }));

  const accountCodes = Array.from(
    new Set(
      [
        ...salaryCodes.flatMap((item) => [item.accountCode, item.votDebit, item.votCredit]),
        ...agencies.flatMap((item) => [item.accountCode, item.votDebit, item.votCredit]),
      ].filter(Boolean),
    ),
  )
    .sort((a, b) => String(a).localeCompare(String(b)))
    .map((value) => ({ label: `${value} - Mock API Integrasi`, value }));

  const agencyCodes = agencies
    .map((item) => ({
      label: `${item.agencyCode} - ${item.agencyName}`,
      value: item.agencyCode,
    }))
    .sort((a, b) => String(a.label).localeCompare(String(b.label)));

  return {
    integrationSource: integrations.map((item) => item.integrationName),
    costCenters,
    accountCodes,
    agencyCodes,
    appointmentTypes: appointmentTypes.map((value) => ({ label: value, value })),
    employeeStatuses: employeeStatuses.map((value) => ({ label: value, value })),
  };
}

const payrollStorageService = {
  getAll,
  getById,
  create,
  update,
  remove,
  seedIfEmpty,
  generateId,
  addAuditTrail,
  clearPayrollData,
  resetDemoData,
  getIntegrationReferenceData,
};

export default payrollStorageService;
