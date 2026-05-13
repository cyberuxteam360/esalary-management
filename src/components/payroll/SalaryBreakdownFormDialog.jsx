import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/forms/FormParts";
import { computeSalaryBreakdownTotals } from "@/utils/payrollUtils";

const emptyRow = {
  amount: "",
  breakdownType: "INCOME",
  costCentreCode: "",
  debitCreditType: "DR",
  description: "",
  votCode: "",
};

function normalizeRecord(record) {
  return {
    staffIdentificationNumber: record?.staffIdentificationNumber || "",
    staffName: record?.staffName || "",
    staffNumber: record?.staffNumber || "",
    departmentCode: record?.departmentCode || "",
    accountNumber: record?.accountNumber || "",
    bankCode: record?.bankCode || "",
    subIncomeTotal: record?.subIncomeTotal || "0.00",
    subDeductTotal: record?.subDeductTotal || "0.00",
    subNetTotal: record?.subNetTotal || "0.00",
    monthlySalaryBreakdownList: record?.monthlySalaryBreakdownList?.length ? record.monthlySalaryBreakdownList : [{ ...emptyRow }],
  };
}

export default function SalaryBreakdownFormDialog({ open, onClose, initialValues, onSubmit }) {
  const [formData, setFormData] = useState(normalizeRecord(initialValues));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(normalizeRecord(initialValues));
    setErrors({});
  }, [initialValues, open]);

  const totals = useMemo(
    () =>
      computeSalaryBreakdownTotals(
        formData.monthlySalaryBreakdownList.map((item) => ({
          ...item,
          amount: Number(item.amount || 0),
        })),
      ),
    [formData.monthlySalaryBreakdownList],
  );

  useEffect(() => {
    setFormData((current) => ({ ...current, ...totals }));
  }, [totals]);

  const updateParent = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const updateRow = (index, field, value) => {
    setFormData((current) => ({
      ...current,
      monthlySalaryBreakdownList: current.monthlySalaryBreakdownList.map((item, rowIndex) =>
        rowIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
    setErrors((current) => {
      const key = `row-${index}-${field}`;
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const addRow = () => {
    setFormData((current) => ({
      ...current,
      monthlySalaryBreakdownList: [...current.monthlySalaryBreakdownList, { ...emptyRow }],
    }));
  };

  const removeRow = (index) => {
    setFormData((current) => ({
      ...current,
      monthlySalaryBreakdownList: current.monthlySalaryBreakdownList.filter((_, rowIndex) => rowIndex !== index),
    }));
  };

  const handleReset = () => {
    setFormData(normalizeRecord(initialValues));
    setErrors({});
  };

  const handleSave = () => {
    const nextErrors = {};
    ["staffNumber", "staffName", "departmentCode", "accountNumber", "bankCode"].forEach((field) => {
      if (!String(formData[field] || "").trim()) {
        nextErrors[field] = "Medan ini wajib diisi.";
      }
    });

    if (!formData.monthlySalaryBreakdownList.length) {
      nextErrors.monthlySalaryBreakdownList = "Sekurang-kurangnya satu breakdown item diperlukan.";
    }

    formData.monthlySalaryBreakdownList.forEach((item, index) => {
      if (item.amount === "" || Number.isNaN(Number(item.amount)) || Number(item.amount) < 0) {
        nextErrors[`row-${index}-amount`] = "Amaun mesti nombor dan tidak negatif.";
      }
      ["breakdownType", "debitCreditType", "votCode", "costCentreCode", "description"].forEach((field) => {
        if (!String(item[field] || "").trim()) {
          nextErrors[`row-${index}-${field}`] = "Medan ini wajib diisi.";
        }
      });
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      ...formData,
      ...totals,
      monthlySalaryBreakdownList: formData.monthlySalaryBreakdownList.map((item) => ({
        ...item,
        amount: Number(item.amount || 0).toFixed(2),
      })),
    });
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{initialValues?.id ? "Kemaskini Salary Breakdown" : "Tambah Salary Breakdown"}</DialogTitle>
          <DialogDescription>Struktur parent-child dikekalkan berdasarkan JSON guideline untuk integrasi backend kemudian.</DialogDescription>
        </DialogHeader>

        <Card>
          <CardHeader>
            <CardTitle>Parent Record</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <Field label="Staff Identification Number">
              <Input value={formData.staffIdentificationNumber} onChange={(event) => updateParent("staffIdentificationNumber", event.target.value)} />
            </Field>
            <Field label="Staff Name">
              <Input value={formData.staffName} onChange={(event) => updateParent("staffName", event.target.value)} />
              {errors.staffName ? <p className="mt-1 text-xs text-rose-600">{errors.staffName}</p> : null}
            </Field>
            <Field label="Staff Number">
              <Input value={formData.staffNumber} onChange={(event) => updateParent("staffNumber", event.target.value)} />
              {errors.staffNumber ? <p className="mt-1 text-xs text-rose-600">{errors.staffNumber}</p> : null}
            </Field>
            <Field label="Department Code">
              <Input value={formData.departmentCode} onChange={(event) => updateParent("departmentCode", event.target.value)} />
              {errors.departmentCode ? <p className="mt-1 text-xs text-rose-600">{errors.departmentCode}</p> : null}
            </Field>
            <Field label="Account Number">
              <Input value={formData.accountNumber} onChange={(event) => updateParent("accountNumber", event.target.value)} />
              {errors.accountNumber ? <p className="mt-1 text-xs text-rose-600">{errors.accountNumber}</p> : null}
            </Field>
            <Field label="Bank Code">
              <Input value={formData.bankCode} onChange={(event) => updateParent("bankCode", event.target.value)} />
              {errors.bankCode ? <p className="mt-1 text-xs text-rose-600">{errors.bankCode}</p> : null}
            </Field>
            <Field label="Sub Income Total">
              <Input value={formData.subIncomeTotal} readOnly />
            </Field>
            <Field label="Sub Deduct Total">
              <Input value={formData.subDeductTotal} readOnly />
            </Field>
            <Field label="Sub Net Total">
              <Input value={formData.subNetTotal} readOnly />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>monthlySalaryBreakdownList</CardTitle>
            <Button size="sm" onClick={addRow}>
              <Plus className="h-4 w-4" />
              Add Breakdown Row
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.monthlySalaryBreakdownList ? <p className="text-sm text-rose-600">{errors.monthlySalaryBreakdownList}</p> : null}
            {formData.monthlySalaryBreakdownList.map((row, index) => (
              <div key={`${index}-${row.description}`} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">Breakdown Row #{index + 1}</p>
                  <Button variant="ghost" size="sm" onClick={() => removeRow(index)} disabled={formData.monthlySalaryBreakdownList.length === 1}>
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label="Amount">
                    <Input type="number" min="0" step="0.01" value={row.amount} onChange={(event) => updateRow(index, "amount", event.target.value)} />
                    {errors[`row-${index}-amount`] ? <p className="mt-1 text-xs text-rose-600">{errors[`row-${index}-amount`]}</p> : null}
                  </Field>
                  <Field label="Breakdown Type">
                    <Select value={row.breakdownType} onChange={(event) => updateRow(index, "breakdownType", event.target.value)}>
                      {["INCOME", "DEDUCT", "PAYABLE", "EMPLOYER_CONTRIBUTION"].map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Cost Centre Code">
                    <Input value={row.costCentreCode} onChange={(event) => updateRow(index, "costCentreCode", event.target.value)} />
                    {errors[`row-${index}-costCentreCode`] ? <p className="mt-1 text-xs text-rose-600">{errors[`row-${index}-costCentreCode`]}</p> : null}
                  </Field>
                  <Field label="Debit / Credit Type">
                    <Select value={row.debitCreditType} onChange={(event) => updateRow(index, "debitCreditType", event.target.value)}>
                      {["DR", "CR"].map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Description">
                    <Input value={row.description} onChange={(event) => updateRow(index, "description", event.target.value)} />
                    {errors[`row-${index}-description`] ? <p className="mt-1 text-xs text-rose-600">{errors[`row-${index}-description`]}</p> : null}
                  </Field>
                  <Field label="VOT Code">
                    <Input value={row.votCode} onChange={(event) => updateRow(index, "votCode", event.target.value)} />
                    {errors[`row-${index}-votCode`] ? <p className="mt-1 text-xs text-rose-600">{errors[`row-${index}-votCode`]}</p> : null}
                  </Field>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <DialogFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

