import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const typeOptions = ["Pendapatan", "Potongan", "Caruman Majikan", "Tuntutan", "Bonus", "GCR"];
const categoryOptions = ["Tetap", "Tidak Tetap"];
const calculationTypeOptions = ["Fixed Amount", "Percentage", "Formula", "Manual Entry"];
const statusOptions = ["Aktif", "Tidak Aktif"];
const entrySideOptions = [
  { label: "Debit (DR)", value: "DR" },
  { label: "Credit (CR)", value: "CR" },
];

function normalizeValues(initialValues = {}) {
  return {
    salaryCode: initialValues.salaryCode || "",
    salaryName: initialValues.salaryName || "",
    type: initialValues.type || "Pendapatan",
    category: initialValues.category || "Tetap",
    calculationType: initialValues.calculationType || "Fixed Amount",
    defaultAmount:
      initialValues.defaultAmount === 0 ? "0" : String(initialValues.defaultAmount || ""),
    defaultPercentage:
      initialValues.defaultPercentage === 0 ? "0" : String(initialValues.defaultPercentage || ""),
    formula: initialValues.formula || "",
    costCenter: initialValues.costCenter || "",
    accountCodeDebit: initialValues.accountCodeDebit || initialValues.accountCode || initialValues.votDebit || "",
    accountCodeCredit: initialValues.accountCodeCredit || initialValues.accountCode || initialValues.votCredit || "",
    debitCreditType: initialValues.debitCreditType || "DR",
    hasAgency: Boolean(initialValues.hasAgency || initialValues.agencyCode),
    agencyCode: initialValues.agencyCode || "",
    agencyCostCenter: initialValues.agencyCostCenter || "",
    agencyAccountCodeDebit: initialValues.agencyAccountCodeDebit || initialValues.agencyVotDebit || "",
    agencyAccountCodeCredit: initialValues.agencyAccountCodeCredit || initialValues.agencyVotCredit || "",
    processingFeePercentage:
      initialValues.processingFeePercentage === 0
        ? "0"
        : String(initialValues.processingFeePercentage || ""),
    status: initialValues.status || "Aktif",
  };
}

function buildErrors(values) {
  const errors = {};

  if (!String(values.salaryCode || "").trim()) {
    errors.salaryCode = "Kod gaji adalah wajib.";
  }
  if (!String(values.salaryName || "").trim()) {
    errors.salaryName = "Nama kod gaji adalah wajib.";
  }
  if (!String(values.type || "").trim()) {
    errors.type = "Jenis kod adalah wajib.";
  }
  if (!String(values.category || "").trim()) {
    errors.category = "Kategori adalah wajib.";
  }
  if (!String(values.calculationType || "").trim()) {
    errors.calculationType = "Cara kiraan adalah wajib.";
  }
  if (!String(values.costCenter || "").trim()) {
    errors.costCenter = "Pusat kos adalah wajib.";
  }
  if (!String(values.accountCodeDebit || "").trim()) {
    errors.accountCodeDebit = "Kod akaun debit adalah wajib.";
  }
  if (!String(values.accountCodeCredit || "").trim()) {
    errors.accountCodeCredit = "Kod akaun credit adalah wajib.";
  }
  if (!String(values.debitCreditType || "").trim()) {
    errors.debitCreditType = "Pilihan debit / credit adalah wajib.";
  }
  if (!String(values.status || "").trim()) {
    errors.status = "Status adalah wajib.";
  }

  if (values.calculationType === "Fixed Amount") {
    const amount = Number(values.defaultAmount || 0);
    if (!String(values.defaultAmount || "").trim()) {
      errors.defaultAmount = "Amaun tetap adalah wajib.";
    } else if (Number.isNaN(amount) || amount < 0) {
      errors.defaultAmount = "Amaun tetap tidak boleh negatif.";
    }
  }

  if (values.calculationType === "Percentage") {
    const percentage = Number(values.defaultPercentage || 0);
    if (!String(values.defaultPercentage || "").trim()) {
      errors.defaultPercentage = "Peratus adalah wajib.";
    } else if (Number.isNaN(percentage) || percentage < 0) {
      errors.defaultPercentage = "Peratus tidak boleh negatif.";
    }
  }

  if (values.calculationType === "Formula" && !String(values.formula || "").trim()) {
    errors.formula = "Formula adalah wajib.";
  }

  if (values.hasAgency && !String(values.agencyCode || "").trim()) {
    errors.agencyCode = "Kod agensi adalah wajib untuk jenis ini.";
  }
  if (values.hasAgency && !String(values.agencyCostCenter || "").trim()) {
    errors.agencyCostCenter = "Pusat kos agensi adalah wajib.";
  }
  if (values.hasAgency && !String(values.agencyAccountCodeDebit || "").trim()) {
    errors.agencyAccountCodeDebit = "Kod akaun debit agensi adalah wajib.";
  }
  if (values.hasAgency && !String(values.agencyAccountCodeCredit || "").trim()) {
    errors.agencyAccountCodeCredit = "Kod akaun credit agensi adalah wajib.";
  }
  if (values.hasAgency && String(values.processingFeePercentage || "").trim()) {
    const fee = Number(values.processingFeePercentage || 0);
    if (Number.isNaN(fee) || fee < 0) {
      errors.processingFeePercentage = "Peratus fee proses tidak boleh negatif.";
    }
  }

  return errors;
}

function Field({ label, error, children }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

export default function SalaryCodeFormDialog({
  open,
  onClose,
  title,
  description,
  initialValues,
  optionSets,
  onSubmit,
}) {
  const [formData, setFormData] = useState(normalizeValues(initialValues));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(normalizeValues(initialValues));
    setErrors({});
  }, [initialValues, open]);

  const updateField = (name, value) => {
    setFormData((current) => {
      const next = { ...current, [name]: value };

      if (name === "calculationType") {
        if (value !== "Fixed Amount") next.defaultAmount = "";
        if (value !== "Percentage") next.defaultPercentage = "";
        if (value !== "Formula") next.formula = "";
      }

      if (name === "hasAgency" && !value) {
        next.agencyCode = "";
        next.agencyCostCenter = "";
        next.agencyAccountCodeDebit = "";
        next.agencyAccountCodeCredit = "";
        next.processingFeePercentage = "";
      }

      return next;
    });

    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleReset = () => {
    setFormData(normalizeValues(initialValues));
    setErrors({});
  };

  const handleSubmit = () => {
    const nextErrors = buildErrors(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 px-6 py-5">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Maklumat Utama Kod Gaji</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Kod Gaji" error={errors.salaryCode}>
                <Input value={formData.salaryCode} onChange={(event) => updateField("salaryCode", event.target.value)} />
              </Field>
              <Field label="Nama Kod Gaji" error={errors.salaryName}>
                <Input value={formData.salaryName} onChange={(event) => updateField("salaryName", event.target.value)} />
              </Field>
              <Field label="Status" error={errors.status}>
                <Select value={formData.status} onChange={(event) => updateField("status", event.target.value)}>
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Jenis Kod" error={errors.type}>
                <Select value={formData.type} onChange={(event) => updateField("type", event.target.value)}>
                  {typeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kategori" error={errors.category}>
                <Select value={formData.category} onChange={(event) => updateField("category", event.target.value)}>
                  {categoryOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Cara Kiraan" error={errors.calculationType}>
                <Select value={formData.calculationType} onChange={(event) => updateField("calculationType", event.target.value)}>
                  {calculationTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Rujukan Integrasi</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Pusat Kos" error={errors.costCenter}>
                <Select value={formData.costCenter} onChange={(event) => updateField("costCenter", event.target.value)}>
                  <option value="">Pilih pusat kos</option>
                  {(optionSets?.costCenters || []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kod Akaun Debit" error={errors.accountCodeDebit}>
                <Select value={formData.accountCodeDebit} onChange={(event) => updateField("accountCodeDebit", event.target.value)}>
                  <option value="">Pilih kod akaun debit</option>
                  {(optionSets?.accountCodes || []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kod Akaun Credit" error={errors.accountCodeCredit}>
                <Select value={formData.accountCodeCredit} onChange={(event) => updateField("accountCodeCredit", event.target.value)}>
                  <option value="">Pilih kod akaun credit</option>
                  {(optionSets?.accountCodes || []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Default Debit / Credit" error={errors.debitCreditType}>
                <Select value={formData.debitCreditType} onChange={(event) => updateField("debitCreditType", event.target.value)}>
                  {entrySideOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="md:col-span-2 xl:col-span-3">
                <Checkbox
                  checked={formData.hasAgency}
                  onCheckedChange={(checked) => updateField("hasAgency", checked)}
                  label="Ada Agensi"
                />
              </div>
              {formData.hasAgency ? (
                <>
                  <Field label="Kod Agensi" error={errors.agencyCode}>
                    <Select value={formData.agencyCode} onChange={(event) => updateField("agencyCode", event.target.value)}>
                      <option value="">Pilih kod agensi</option>
                      {(optionSets?.agencyCodes || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Pusat Kos Agensi" error={errors.agencyCostCenter}>
                    <Select value={formData.agencyCostCenter} onChange={(event) => updateField("agencyCostCenter", event.target.value)}>
                      <option value="">Pilih pusat kos agensi</option>
                      {(optionSets?.costCenters || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Kod Akaun Debit Agensi" error={errors.agencyAccountCodeDebit}>
                    <Select value={formData.agencyAccountCodeDebit} onChange={(event) => updateField("agencyAccountCodeDebit", event.target.value)}>
                      <option value="">Pilih kod akaun debit agensi</option>
                      {(optionSets?.accountCodes || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Kod Akaun Credit Agensi" error={errors.agencyAccountCodeCredit}>
                    <Select value={formData.agencyAccountCodeCredit} onChange={(event) => updateField("agencyAccountCodeCredit", event.target.value)}>
                      <option value="">Pilih kod akaun credit agensi</option>
                      {(optionSets?.accountCodes || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Peratus Fee Proses Agensi" error={errors.processingFeePercentage}>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.processingFeePercentage}
                      onChange={(event) => updateField("processingFeePercentage", event.target.value)}
                      placeholder="Contoh: 1.50"
                    />
                  </Field>
                </>
              ) : null}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Konfigurasi Kiraan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {formData.calculationType === "Fixed Amount" ? (
                <Field label="Amaun Tetap" error={errors.defaultAmount}>
                  <Input type="number" min="0" step="0.01" value={formData.defaultAmount} onChange={(event) => updateField("defaultAmount", event.target.value)} />
                </Field>
              ) : null}

              {formData.calculationType === "Percentage" ? (
                <Field label="Peratus" error={errors.defaultPercentage}>
                  <Input type="number" min="0" step="0.01" value={formData.defaultPercentage} onChange={(event) => updateField("defaultPercentage", event.target.value)} />
                </Field>
              ) : null}

              {formData.calculationType === "Formula" ? (
                <div className="md:col-span-2 xl:col-span-3">
                <Field label="Formula" error={errors.formula}>
                    <Input value={formData.formula} onChange={(event) => updateField("formula", event.target.value)} placeholder="Contoh: basicSalary * 0.11" />
                  </Field>
                  <p className="mt-2 text-xs text-slate-500">
                    Formula tidak perlu masukkan kod gaji. Guna pemboleh ubah seperti <code>basicSalary</code>, <code>gcrDays</code>, <code>defaultAmount</code> atau <code>defaultPercentage</code>.
                  </p>
                </div>
              ) : null}

              {formData.calculationType === "Manual Entry" ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 md:col-span-2 xl:col-span-3">
                  Amaun untuk kod ini akan dimasukkan secara manual semasa pengguna memilih kod gaji dalam modul pekerja atau batch.
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
