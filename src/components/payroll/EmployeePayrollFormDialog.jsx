import { Fragment, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { calculateSalaryCodeAmount, formatCurrency } from "@/utils/payrollUtils";

const blankRow = {
  code: "",
  description: "",
  costCentreCode: "",
  votCode: "",
  amount: "",
};

const payrollStatusOptions = ["AKTIF", "TIDAK AKTIF"];

function normalizeRows(rows = []) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => ({
    code: row.code || "",
    description: row.description || "",
    costCentreCode: row.costCentreCode || "",
    votCode: row.votCode || "",
    amount: row.amount === 0 ? "0" : String(row.amount || ""),
  }));
}

function buildErrors(formData) {
  const errors = {};

  if (!String(formData.staffIdentificationNumber || "").trim()) {
    errors.staffIdentificationNumber = "Staff Identification Number adalah wajib.";
  }
  if (!String(formData.staffName || "").trim()) {
    errors.staffName = "Staff Name adalah wajib.";
  }
  if (!String(formData.staffNumber || "").trim()) {
    errors.staffNumber = "Staff Number adalah wajib.";
  }
  if (!String(formData.tarafLantikan || "").trim()) {
    errors.tarafLantikan = "Taraf lantikan adalah wajib.";
  }
  if (!String(formData.epfNo || "").trim()) {
    errors.epfNo = "EPF No adalah wajib.";
  }
  if (!String(formData.hireDate || "").trim()) {
    errors.hireDate = "Tarikh pengambilan adalah wajib.";
  }
  if (!String(formData.accountNumber || "").trim()) {
    errors.accountNumber = "Account Number adalah wajib.";
  }
  if (!String(formData.bankCode || "").trim()) {
    errors.bankCode = "Bank Code adalah wajib.";
  }
  if (!String(formData.jabatan || "").trim()) {
    errors.jabatan = "Jabatan adalah wajib.";
  }
  if (!String(formData.status || "").trim()) {
    errors.status = "Status adalah wajib.";
  }
  if (!String(formData.statusGaji || "").trim()) {
    errors.statusGaji = "Status gaji adalah wajib.";
  }
  if (!String(formData.jawatan || "").trim()) {
    errors.jawatan = "Jawatan adalah wajib.";
  }

  const gajiPokok = Number(formData.gajiPokok || 0);
  if (!String(formData.gajiPokok || "").trim()) {
    errors.gajiPokok = "Gaji pokok adalah wajib.";
  } else if (Number.isNaN(gajiPokok) || gajiPokok < 0) {
    errors.gajiPokok = "Gaji pokok tidak boleh negatif.";
  }

  ["pendapatanTetap", "potonganTetap", "sumbanganTetap"].forEach((sectionKey) => {
    (formData[sectionKey] || []).forEach((row, index) => {
      const hasValue = Object.values(row || {}).some((value) => String(value || "").trim());
      if (!hasValue) return;

      ["code", "description", "costCentreCode", "votCode"].forEach((field) => {
        if (!String(row[field] || "").trim()) {
          errors[`${sectionKey}.${index}.${field}`] = "Maklumat baris tidak lengkap.";
        }
      });

      const amount = Number(String(row.amount || "").replace(/,/g, ""));
      if (String(row.amount || "").trim() === "") {
        errors[`${sectionKey}.${index}.amount`] = "Amaun adalah wajib.";
      } else if (Number.isNaN(amount) || amount < 0) {
        errors[`${sectionKey}.${index}.amount`] = "Amaun mesti nombor dan tidak negatif.";
      }
    });
  });

  return errors;
}

function PayrollItemsTable({ title, rows, sectionKey, errors, onAdd, onChange, onRemove, totalAmount, optionSets }) {
  const codeOptions =
    sectionKey === "pendapatanTetap"
      ? optionSets?.pendapatanCodeOptions || []
      : sectionKey === "potonganTetap"
        ? optionSets?.potonganCodeOptions || []
        : optionSets?.sumbanganCodeOptions || [];
  const costCentreOptions = optionSets?.costCentreOptions || [];
  const votOptions = optionSets?.votOptions || [];

  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="mt-1 text-sm text-slate-500">Isi item dalam bentuk table supaya terus boleh digunakan untuk modul gaji.</p>
        </div>
        <Button size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          Add Row
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kod</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Pusat Kos</TableHead>
                <TableHead>Kod Akaun</TableHead>
                <TableHead className="w-36">Amaun</TableHead>
                <TableHead className="w-24">Tindakan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((row, index) => (
                  <TableRow key={`${sectionKey}-${index}`}>
                    <TableCell>
                      <Select value={row.code || ""} onChange={(event) => onChange(index, "code", event.target.value)}>
                        <option value="">Pilih kod gaji</option>
                        {codeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      {errors[`${sectionKey}.${index}.code`] ? <p className="mt-1 text-xs text-rose-600">{errors[`${sectionKey}.${index}.code`]}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Input value={row.description || ""} onChange={(event) => onChange(index, "description", event.target.value)} placeholder="Keterangan" />
                      {errors[`${sectionKey}.${index}.description`] ? <p className="mt-1 text-xs text-rose-600">{errors[`${sectionKey}.${index}.description`]}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Select value={row.costCentreCode || ""} onChange={(event) => onChange(index, "costCentreCode", event.target.value)}>
                        <option value="">Pilih pusat kos</option>
                        {costCentreOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      {errors[`${sectionKey}.${index}.costCentreCode`] ? <p className="mt-1 text-xs text-rose-600">{errors[`${sectionKey}.${index}.costCentreCode`]}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Select value={row.votCode || ""} onChange={(event) => onChange(index, "votCode", event.target.value)}>
                        <option value="">Pilih kod akaun</option>
                        {votOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                      {errors[`${sectionKey}.${index}.votCode`] ? <p className="mt-1 text-xs text-rose-600">{errors[`${sectionKey}.${index}.votCode`]}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Input type="number" min="0" step="0.01" value={row.amount || ""} onChange={(event) => onChange(index, "amount", event.target.value)} placeholder="0.00" />
                      {errors[`${sectionKey}.${index}.amount`] ? <p className="mt-1 text-xs text-rose-600">{errors[`${sectionKey}.${index}.amount`]}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" onClick={() => onRemove(index)}>
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-slate-500">
                    Tiada item direkodkan lagi.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex justify-end">
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            Jumlah: {formatCurrency(totalAmount)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function EmployeePayrollFormDialog({
  open,
  onClose,
  title,
  description,
  initialValues,
  optionSets,
  onSubmit,
  submitLabel = "Simpan",
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [showDraftSlip, setShowDraftSlip] = useState(true);

  useEffect(() => {
    setFormData({
      ...initialValues,
      pendapatanTetap: normalizeRows(initialValues.pendapatanTetap),
      potonganTetap: normalizeRows(initialValues.potonganTetap),
      sumbanganTetap: normalizeRows(initialValues.sumbanganTetap),
    });
    setErrors({});
    setShowDraftSlip(true);
  }, [initialValues, open]);

  const totalPendapatan = useMemo(
    () => (formData.pendapatanTetap || []).reduce((sum, item) => sum + (Number(item.amount || 0) || 0), 0),
    [formData.pendapatanTetap],
  );
  const totalPotongan = useMemo(
    () => (formData.potonganTetap || []).reduce((sum, item) => sum + (Number(item.amount || 0) || 0), 0),
    [formData.potonganTetap],
  );
  const totalSumbangan = useMemo(
    () => (formData.sumbanganTetap || []).reduce((sum, item) => sum + (Number(item.amount || 0) || 0), 0),
    [formData.sumbanganTetap],
  );
  const anggaranNet = useMemo(() => totalPendapatan - totalPotongan, [totalPendapatan, totalPotongan]);

  const draftSlipSections = [
    {
      key: "pendapatan",
      title: "Pendapatan",
      items: formData.pendapatanTetap || [],
      totalLabel: "Jumlah Pendapatan",
      totalAmount: totalPendapatan,
    },
    {
      key: "potongan",
      title: "Potongan",
      items: formData.potonganTetap || [],
      totalLabel: "Jumlah Potongan",
      totalAmount: totalPotongan,
    },
    {
      key: "sumbangan",
      title: "Sumbangan",
      items: formData.sumbanganTetap || [],
      totalLabel: "Jumlah Sumbangan",
      totalAmount: totalSumbangan,
    },
  ];

  const getCodeOptions = (sectionKey) =>
    sectionKey === "pendapatanTetap"
      ? optionSets?.pendapatanCodeOptions || []
      : sectionKey === "potonganTetap"
        ? optionSets?.potonganCodeOptions || []
        : optionSets?.sumbanganCodeOptions || [];

  const applyCodeSelection = (sectionKey, index, code) => {
    const selectedCode = getCodeOptions(sectionKey).find((option) => option.value === code);
    if (!selectedCode?.meta) return;

    updateRow(sectionKey, index, "description", selectedCode.meta.description);
    updateRow(sectionKey, index, "costCentreCode", selectedCode.meta.costCentreCode);
    updateRow(sectionKey, index, "votCode", selectedCode.meta.accountCode);

    const nextAmount = calculateSalaryCodeAmount(selectedCode.meta, {
      basicSalary: formData.gajiPokok,
      currentAmount: (formData[sectionKey] || [])[index]?.amount,
    });

    if (selectedCode.meta.calculationType !== "Manual Entry" || !String((formData[sectionKey] || [])[index]?.amount || "").trim()) {
      updateRow(sectionKey, index, "amount", String(nextAmount));
    }
  };

  const recalculateRowsByBasicSalary = (nextSalary) => {
    ["pendapatanTetap", "potonganTetap", "sumbanganTetap"].forEach((sectionKey) => {
      (formData[sectionKey] || []).forEach((row, index) => {
        const selectedCode = getCodeOptions(sectionKey).find((option) => option.value === row.code);
        if (!selectedCode?.meta) return;
        if (selectedCode.meta.calculationType === "Manual Entry") return;

        const nextAmount = calculateSalaryCodeAmount(selectedCode.meta, {
          basicSalary: nextSalary,
          currentAmount: row.amount,
        });
        updateRow(sectionKey, index, "amount", String(nextAmount));
      });
    });
  };

  const updateField = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });

    if (name === "gajiPokok") {
      recalculateRowsByBasicSalary(value);
    }
  };

  const updateRow = (sectionKey, index, field, value) => {
    setFormData((current) => ({
      ...current,
      [sectionKey]: (current[sectionKey] || []).map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[`${sectionKey}.${index}.${field}`];
      return next;
    });
  };

  const addRow = (sectionKey) => {
    setFormData((current) => ({
      ...current,
      [sectionKey]: [...(current[sectionKey] || []), { ...blankRow }],
    }));
  };

  const removeRow = (sectionKey, index) => {
    setFormData((current) => ({
      ...current,
      [sectionKey]: (current[sectionKey] || []).filter((_, rowIndex) => rowIndex !== index),
    }));
    setErrors((current) => {
      const next = {};
      Object.entries(current).forEach(([key, value]) => {
        if (!key.startsWith(`${sectionKey}.${index}.`)) {
          next[key] = value;
        }
      });
      return next;
    });
  };

  const handleReset = () => {
    setFormData({
      ...initialValues,
      pendapatanTetap: normalizeRows(initialValues.pendapatanTetap),
      potonganTetap: normalizeRows(initialValues.potonganTetap),
      sumbanganTetap: normalizeRows(initialValues.sumbanganTetap),
    });
    setErrors({});
  };

  const handleSubmit = () => {
    const nextErrors = buildErrors(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    onSubmit({
      ...formData,
      pendapatanTetap: normalizeRows(formData.pendapatanTetap).filter((row) => Object.values(row).some((value) => String(value || "").trim())).map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
      })),
      potonganTetap: normalizeRows(formData.potonganTetap).filter((row) => Object.values(row).some((value) => String(value || "").trim())).map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
      })),
      sumbanganTetap: normalizeRows(formData.sumbanganTetap).filter((row) => Object.values(row).some((value) => String(value || "").trim())).map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
      })),
    });
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-7xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 px-6 py-5">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Maklumat Pekerja</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div>
                <Label>Staff Identification Number</Label>
                <div className="mt-2">
                  <Input value={formData.staffIdentificationNumber || ""} onChange={(event) => updateField("staffIdentificationNumber", event.target.value)} />
                  {errors.staffIdentificationNumber ? <p className="mt-1 text-xs text-rose-600">{errors.staffIdentificationNumber}</p> : null}
                </div>
              </div>
              <div>
                <Label>Staff Name</Label>
                <div className="mt-2">
                  <Input value={formData.staffName || ""} onChange={(event) => updateField("staffName", event.target.value)} />
                  {errors.staffName ? <p className="mt-1 text-xs text-rose-600">{errors.staffName}</p> : null}
                </div>
              </div>
              <div>
                <Label>Staff Number</Label>
                <div className="mt-2">
                  <Input value={formData.staffNumber || ""} onChange={(event) => updateField("staffNumber", event.target.value)} />
                  {errors.staffNumber ? <p className="mt-1 text-xs text-rose-600">{errors.staffNumber}</p> : null}
                </div>
              </div>
              <div>
                <Label>Taraf Lantikan</Label>
                <div className="mt-2">
                  <Select value={formData.tarafLantikan || ""} onChange={(event) => updateField("tarafLantikan", event.target.value)}>
                    <option value="">Pilih taraf lantikan</option>
                    {(optionSets?.appointmentTypeOptions || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  {errors.tarafLantikan ? <p className="mt-1 text-xs text-rose-600">{errors.tarafLantikan}</p> : null}
                </div>
              </div>
              <div>
                <Label>Jabatan</Label>
                <div className="mt-2">
                  <Select value={formData.jabatan || ""} onChange={(event) => updateField("jabatan", event.target.value)}>
                    <option value="">Pilih jabatan</option>
                    {(optionSets?.jabatanOptions || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  {errors.jabatan ? <p className="mt-1 text-xs text-rose-600">{errors.jabatan}</p> : null}
                </div>
              </div>
              <div>
                <Label>EPF No</Label>
                <div className="mt-2">
                  <Input value={formData.epfNo || ""} onChange={(event) => updateField("epfNo", event.target.value)} />
                  {errors.epfNo ? <p className="mt-1 text-xs text-rose-600">{errors.epfNo}</p> : null}
                </div>
              </div>
              <div>
                <Label>Tarikh Pengambilan</Label>
                <div className="mt-2">
                  <Input type="date" value={formData.hireDate || ""} onChange={(event) => updateField("hireDate", event.target.value)} />
                  {errors.hireDate ? <p className="mt-1 text-xs text-rose-600">{errors.hireDate}</p> : null}
                </div>
              </div>
              <div>
                <Label>Jawatan</Label>
                <div className="mt-2">
                  <Select value={formData.jawatan || ""} onChange={(event) => updateField("jawatan", event.target.value)}>
                    <option value="">Pilih jawatan</option>
                    {(optionSets?.jawatanOptions || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  {errors.jawatan ? <p className="mt-1 text-xs text-rose-600">{errors.jawatan}</p> : null}
                </div>
              </div>
              <div>
                <Label>Gaji Pokok</Label>
                <div className="mt-2">
                  <Input type="number" min="0" step="0.01" value={formData.gajiPokok || ""} onChange={(event) => updateField("gajiPokok", event.target.value)} />
                  {errors.gajiPokok ? <p className="mt-1 text-xs text-rose-600">{errors.gajiPokok}</p> : null}
                </div>
              </div>
              <div>
                <Label>Account Number</Label>
                <div className="mt-2">
                  <Input value={formData.accountNumber || ""} onChange={(event) => updateField("accountNumber", event.target.value)} />
                  {errors.accountNumber ? <p className="mt-1 text-xs text-rose-600">{errors.accountNumber}</p> : null}
                </div>
              </div>
              <div>
                <Label>Bank Code</Label>
                <div className="mt-2">
                  <Select value={formData.bankCode || ""} onChange={(event) => updateField("bankCode", event.target.value)}>
                    <option value="">Pilih bank</option>
                    {(optionSets?.bankOptions || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  {errors.bankCode ? <p className="mt-1 text-xs text-rose-600">{errors.bankCode}</p> : null}
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <div className="mt-2">
                  <Select value={formData.status || ""} onChange={(event) => updateField("status", event.target.value)}>
                    <option value="">Pilih status</option>
                    {(optionSets?.employeeStatusOptions || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                    {!(optionSets?.employeeStatusOptions || []).length && ["Aktif", "Tidak Aktif", "Bersara", "Tamat Kontrak"].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                  {errors.status ? <p className="mt-1 text-xs text-rose-600">{errors.status}</p> : null}
                </div>
              </div>
              <div>
                <Label>Status Gaji</Label>
                <div className="mt-2">
                  <Select value={formData.statusGaji || ""} onChange={(event) => updateField("statusGaji", event.target.value)}>
                    <option value="">Pilih status gaji</option>
                    {payrollStatusOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                  {errors.statusGaji ? <p className="mt-1 text-xs text-rose-600">{errors.statusGaji}</p> : null}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle>Draft Slip</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setShowDraftSlip((current) => !current)}>
                  {showDraftSlip ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  {showDraftSlip ? "Tutup" : "Buka"}
                </Button>
              </div>
            </CardHeader>
            {showDraftSlip ? (
              <CardContent>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="overflow-x-auto">
                    <Table className="text-sm">
                      <TableHeader>
                        <TableRow className="bg-slate-900 hover:bg-slate-900">
                          <TableHead className="w-28 text-white">Kod</TableHead>
                          <TableHead className="text-white">Keterangan</TableHead>
                          <TableHead className="w-32 text-white">Pusat Kos</TableHead>
                          <TableHead className="w-40 text-white">Kod Akaun</TableHead>
                          <TableHead className="w-36 text-right text-white">Amaun</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {draftSlipSections.map((section) => {
                          if (!section.items.length) {
                            return (
                              <Fragment key={`${section.key}-grouped`}>
                                <TableRow key={`${section.key}-group`} className="bg-slate-50 hover:bg-slate-50">
                                  <TableCell colSpan={5} className="py-3 font-semibold text-slate-900">
                                    {section.title}
                                  </TableCell>
                                </TableRow>
                                <TableRow key={`${section.key}-empty`}>
                                  <TableCell colSpan={4} className="py-5 text-slate-500">
                                    Tiada rekod {section.title.toLowerCase()}.
                                  </TableCell>
                                  <TableCell className="text-right font-medium text-slate-900">{formatCurrency(0)}</TableCell>
                                </TableRow>
                                <TableRow className="bg-slate-50 hover:bg-slate-50">
                                  <TableCell colSpan={4} className="text-right font-semibold text-slate-900">
                                    {section.totalLabel}:
                                  </TableCell>
                                  <TableCell className="text-right font-semibold text-slate-900">
                                    {formatCurrency(section.totalAmount)}
                                  </TableCell>
                                </TableRow>
                              </Fragment>
                            );
                          }

                          return (
                            <Fragment key={`${section.key}-grouped`}>
                              <TableRow key={`${section.key}-group`} className="bg-slate-50 hover:bg-slate-50">
                                <TableCell colSpan={5} className="py-3 font-semibold text-slate-900">
                                  {section.title}
                                </TableCell>
                              </TableRow>
                              {section.items.map((item, index) => (
                                <TableRow key={`${section.key}-${item.code || "item"}-${index}`}>
                                  <TableCell>{item.code || "-"}</TableCell>
                                  <TableCell>{item.description || "-"}</TableCell>
                                  <TableCell>{item.costCentreCode || "-"}</TableCell>
                                  <TableCell>{item.votCode || "-"}</TableCell>
                                  <TableCell className="text-right font-medium text-slate-900">{formatCurrency(item.amount || 0)}</TableCell>
                                </TableRow>
                              ))}
                              <TableRow className="bg-slate-50 hover:bg-slate-50">
                                <TableCell colSpan={4} className="text-right font-semibold text-slate-900">
                                  {section.totalLabel}:
                                </TableCell>
                                <TableCell className="text-right font-semibold text-slate-900">
                                  {formatCurrency(section.totalAmount)}
                                </TableCell>
                              </TableRow>
                            </Fragment>
                          );
                        })}
                        <TableRow className="bg-slate-900 hover:bg-slate-900">
                          <TableCell colSpan={4} className="text-right font-bold text-white">
                            Gaji Kasar:
                          </TableCell>
                          <TableCell className="text-right font-bold text-white">
                            {formatCurrency(totalPendapatan)}
                          </TableCell>
                        </TableRow>
                        <TableRow className="bg-slate-900 hover:bg-slate-900">
                          <TableCell colSpan={4} className="text-right font-bold text-white">
                            Gaji Bersih:
                          </TableCell>
                          <TableCell className="text-right font-bold text-white">
                            {formatCurrency(anggaranNet)}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            ) : null}
          </Card>

          <PayrollItemsTable
            title="Pendapatan Tetap"
            rows={formData.pendapatanTetap || []}
            sectionKey="pendapatanTetap"
            errors={errors}
            totalAmount={totalPendapatan}
            optionSets={optionSets}
            onAdd={() => addRow("pendapatanTetap")}
            onChange={(index, field, value) => {
              updateRow("pendapatanTetap", index, field, value);
              if (field === "code") {
                applyCodeSelection("pendapatanTetap", index, value);
              }
            }}
            onRemove={(index) => removeRow("pendapatanTetap", index)}
          />

          <PayrollItemsTable
            title="Potongan Tetap"
            rows={formData.potonganTetap || []}
            sectionKey="potonganTetap"
            errors={errors}
            totalAmount={totalPotongan}
            optionSets={optionSets}
            onAdd={() => addRow("potonganTetap")}
            onChange={(index, field, value) => {
              updateRow("potonganTetap", index, field, value);
              if (field === "code") {
                applyCodeSelection("potonganTetap", index, value);
              }
            }}
            onRemove={(index) => removeRow("potonganTetap", index)}
          />

          <PayrollItemsTable
            title="Sumbangan Tetap"
            rows={formData.sumbanganTetap || []}
            sectionKey="sumbanganTetap"
            errors={errors}
            totalAmount={totalSumbangan}
            optionSets={optionSets}
            onAdd={() => addRow("sumbanganTetap")}
            onChange={(index, field, value) => {
              updateRow("sumbanganTetap", index, field, value);
              if (field === "code") {
                applyCodeSelection("sumbanganTetap", index, value);
              }
            }}
            onRemove={(index) => removeRow("sumbanganTetap", index)}
          />
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{submitLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
