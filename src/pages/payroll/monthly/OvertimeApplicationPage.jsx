import { useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Field, Input, Select, Textarea } from "@/components/forms/FormParts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import payrollStorageService from "@/services/payrollStorageService";
import { formatCurrency } from "@/utils/payrollUtils";

function normalizeEmployee(record = {}) {
  return {
    id: record.id,
    staffNumber: record.staffNumber || record.employeeNo || "",
    staffName: record.staffName || record.name || "",
    departmentCode: record.jabatan || record.department || "",
    basicSalary: Number(record.gajiPokok ?? record.basicSalary ?? 0),
    costCentreCode: record.costCenter || record.defaultCostCentre || "120700",
  };
}

const blankRequest = {
  employeeId: "",
  month: "4",
  year: "2026",
  notes: "",
};

const blankLineItem = {
  description: "",
  lineItem: "",
  dateIncurred: "2026-04-15",
  expenseCategory: "Kerja Lebih Masa",
  location: "",
  amount: "",
  taxCode: "TX-0",
  taxRate: "0",
};

const statusLabels = {
  Pending: "Menunggu Kelulusan",
  Approved: "Diluluskan",
  Rejected: "Tolak",
  Completed: "Selesai",
};

export default function OvertimeApplicationPage() {
  payrollStorageService.seedIfEmpty();

  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState(blankRequest);
  const [lineItems, setLineItems] = useState([{ ...blankLineItem }]);
  const [version, setVersion] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [viewRequest, setViewRequest] = useState(null);

  const employees = payrollStorageService.getAll("payroll_employees").map(normalizeEmployee);
  const otApplications = payrollStorageService.getAll("payroll_ot_applications");
  const payrollBatches = payrollStorageService.getAll("payroll_batches");

  const paymentBatchByRequest = useMemo(() => {
    const lookup = new Map();

    payrollBatches.forEach((batch) => {
      (batch.additionalItems || []).forEach((item) => {
        if (!item.sourceOtId) return;
        const current = lookup.get(item.sourceOtId) || [];
        lookup.set(item.sourceOtId, [...current, batch.noBatch || batch.batchNo || "-"]);
      });
    });

    return lookup;
  }, [payrollBatches, version]);

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return otApplications.filter((row) =>
      !keyword ||
      [
        row.applicationNo,
        row.staffNumber,
        row.staffName,
        row.departmentCode,
        row.description,
        row.expenseCategory,
        row.location,
        statusLabels[row.status] || row.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [otApplications, search, version]);

  const selectedEmployee = employees.find((employee) => employee.id === formData.employeeId);
  const total = lineItems.reduce((sum, item) => {
    const amount = Number(item.amount || 0);
    const taxAmount = amount * (Number(item.taxRate || 0) / 100);
    return sum + amount + taxAmount;
  }, 0);

  const updateField = (name, value) => setFormData((current) => ({ ...current, [name]: value }));
  const updateLineItem = (index, name, value) => {
    setLineItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, [name]: value } : item)));
  };
  const addLineItem = () => setLineItems((current) => [...current, { ...blankLineItem }]);
  const removeLineItem = (index) => {
    setLineItems((current) => (current.length === 1 ? current : current.filter((_, itemIndex) => itemIndex !== index)));
  };

  const saveRequest = () => {
    if (!selectedEmployee) {
      toast.error("Sila pilih pekerja untuk permohonan OT/Tuntutan.");
      return;
    }

    const validLineItems = lineItems.filter((item) => item.description.trim() || item.lineItem.trim() || Number(item.amount || 0) > 0);

    if (!validLineItems.length || validLineItems.some((item) => !item.description.trim() || !item.dateIncurred || Number(item.amount || 0) <= 0)) {
      toast.error("Sila lengkapkan penerangan, tarikh dan amaun untuk setiap item.");
      return;
    }

    const firstItem = validLineItems[0];
    const baseAmount = validLineItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const taxAmount = validLineItems.reduce((sum, item) => sum + Number(item.amount || 0) * (Number(item.taxRate || 0) / 100), 0);

    payrollStorageService.create("payroll_ot_applications", {
      applicationNo: `OT-${formData.year}${String(formData.month).padStart(2, "0")}-${String(otApplications.length + 1).padStart(4, "0")}`,
      month: Number(formData.month),
      year: Number(formData.year),
      employeeId: selectedEmployee.id,
      staffNumber: selectedEmployee.staffNumber,
      staffName: selectedEmployee.staffName,
      departmentCode: selectedEmployee.departmentCode,
      otDate: firstItem.dateIncurred,
      dateIncurred: firstItem.dateIncurred,
      hours: 0,
      rate: 0,
      amount: Number(total.toFixed(2)),
      baseAmount: Number(baseAmount.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      taxCode: firstItem.taxCode,
      taxRate: Number(firstItem.taxRate || 0),
      salaryCode: "020",
      description: firstItem.description,
      lineItems: validLineItems,
      lineItemSummary: validLineItems.map((item) => item.lineItem).filter(Boolean).join(", "),
      expenseCategory: firstItem.expenseCategory,
      location: firstItem.location,
      notes: formData.notes,
      attachmentCount: 0,
      costCentreCode: selectedEmployee.costCentreCode,
      votCode: "B14101",
      status: "Pending",
    });
    setFormData(blankRequest);
    setLineItems([{ ...blankLineItem }]);
    setShowForm(false);
    setVersion((current) => current + 1);
    toast.success("Permohonan OT/Tuntutan berjaya dihantar untuk kelulusan.");
  };

  const updateStatus = (row, status) => {
    payrollStorageService.update("payroll_ot_applications", row.id, { status });
    setVersion((current) => current + 1);
    toast.success(status === "Approved" ? "Permohonan telah diluluskan." : "Permohonan telah ditolak.");
  };

  const deleteRequest = (row) => {
    if (row.status !== "Pending") {
      toast.error("Padam hanya dibenarkan untuk status Menunggu Kelulusan.");
      return;
    }

    payrollStorageService.remove("payroll_ot_applications", row.id);
    setVersion((current) => current + 1);
    toast.success("Permohonan OT/Tuntutan dipadam.");
  };

  const getPaymentBatchNos = (row) => {
    const batchNos = [
      ...(paymentBatchByRequest.get(row.id) || []),
      ...(paymentBatchByRequest.get(row.applicationNo) || []),
    ];
    return Array.from(new Set(batchNos)).filter(Boolean);
  };

  const getDisplayStatus = (row) => {
    if (getPaymentBatchNos(row).length) return "Selesai";
    return statusLabels[row.status] || row.status;
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["Pengurusan Gaji", "Gaji Bulanan", "Permohonan OT/Tuntutan", "Borang Permohonan"]}
          title="Borang Permohonan OT/Tuntutan"
          description="Isi maklumat tuntutan dan hantar untuk kelulusan."
        />

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Maklumat Permohonan</CardTitle>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Pekerja">
                <Select value={formData.employeeId} onChange={(event) => updateField("employeeId", event.target.value)}>
                  <option value="">Pilih pekerja</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.staffNumber} - {employee.staffName}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Bulan">
                <Input type="number" min="1" max="12" value={formData.month} onChange={(event) => updateField("month", event.target.value)} />
              </Field>
              <Field label="Tahun">
                <Input type="number" min="2020" value={formData.year} onChange={(event) => updateField("year", event.target.value)} />
              </Field>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">Jadual Item</CardTitle>
                <Button variant="outline" onClick={addLineItem}>
                  <Plus className="h-4 w-4" />
                  Tambah Item
                </Button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[220px]">Penerangan</TableHead>
                      <TableHead className="min-w-[180px]">Item baris</TableHead>
                      <TableHead className="min-w-[160px]">Tarikh ditanggung</TableHead>
                      <TableHead className="min-w-[190px]">Kategori perbelanjaan</TableHead>
                      <TableHead className="min-w-[180px]">Lokasi</TableHead>
                      <TableHead className="min-w-[160px]">Amaun</TableHead>
                      <TableHead className="min-w-[150px]">Kod cukai</TableHead>
                      <TableHead className="min-w-[130px]">Kadar cukai</TableHead>
                      <TableHead className="w-[80px]">Tindakan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Input value={item.description} onChange={(event) => updateLineItem(index, "description", event.target.value)} placeholder="Penerangan" />
                        </TableCell>
                        <TableCell>
                          <Input value={item.lineItem} onChange={(event) => updateLineItem(index, "lineItem", event.target.value)} placeholder="Item baris" />
                        </TableCell>
                        <TableCell>
                          <Input type="date" value={item.dateIncurred} onChange={(event) => updateLineItem(index, "dateIncurred", event.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Select value={item.expenseCategory} onChange={(event) => updateLineItem(index, "expenseCategory", event.target.value)}>
                            <option value="Kerja Lebih Masa">Kerja Lebih Masa</option>
                            <option value="Tuntutan Perjalanan">Tuntutan Perjalanan</option>
                            <option value="Makan Minum">Makan Minum</option>
                            <option value="Lain-lain">Lain-lain</option>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input value={item.location} onChange={(event) => updateLineItem(index, "location", event.target.value)} placeholder="Lokasi" />
                        </TableCell>
                        <TableCell>
                          <div className="flex overflow-hidden rounded-lg border border-border bg-white focus-within:ring-2 focus-within:ring-primary/20">
                            <span className="inline-flex items-center border-r border-border bg-slate-50 px-3 text-sm font-semibold text-slate-600">RM</span>
                            <Input className="border-0 focus-visible:ring-0" type="number" min="0" step="0.01" value={item.amount} onChange={(event) => updateLineItem(index, "amount", event.target.value)} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select value={item.taxCode} onChange={(event) => updateLineItem(index, "taxCode", event.target.value)}>
                            <option value="TX-0">TX-0</option>
                            <option value="TX-6">TX-6</option>
                            <option value="TX-8">TX-8</option>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input type="number" min="0" step="0.01" value={item.taxRate} onChange={(event) => updateLineItem(index, "taxRate", event.target.value)} />
                        </TableCell>
                        <TableCell>
                          <Button size="icon" variant="ghost" onClick={() => removeLineItem(index)} disabled={lineItems.length === 1}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Field label="Nota">
                <Textarea value={formData.notes} onChange={(event) => updateField("notes", event.target.value)} placeholder="Catatan tambahan untuk penyemak" />
              </Field>
            </div>

            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">Lampiran</p>
              <p className="mt-2 text-sm text-slate-500">Tiada lampiran berkaitan dengan permohonan perbelanjaan ini.</p>
            </div>

            <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-500">Jumlah</p>
                <p className="text-2xl font-semibold text-slate-900">{formatCurrency(total)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
                <Button onClick={saveRequest}>
                  <Plus className="h-4 w-4" />
                  Hantar Permohonan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Gaji Bulanan", "Permohonan OT/Tuntutan"]}
        title="Permohonan OT/Tuntutan"
        description="Paparan senarai permohonan untuk diluluskan atau ditolak sebelum ditarik masuk ke Proses Bayaran Gaji."
      />

      <SearchFilterBar
        title="Senarai Permohonan OT/Tuntutan"
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => setSearch("")}
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            Tambah Permohonan OT
          </Button>
        }
      />

      <DataTable
        columns={[
          {
            key: "view",
            header: "Lihat",
            render: (row) => (
              <Button size="sm" variant="outline" onClick={() => setViewRequest(row)}>
                <Eye className="h-3.5 w-3.5" />
                Lihat
              </Button>
            ),
          },
          { key: "applicationNo", header: "No Permohonan" },
          {
            key: "paymentBatchNo",
            header: "No Batch Bayaran Proses Gaji",
            render: (row) => {
              const batchNos = getPaymentBatchNos(row);
              return getDisplayStatus(row) === "Selesai" ? batchNos.join(", ") : "-";
            },
          },
          { key: "staffNumber", header: "No Pekerja" },
          { key: "staffName", header: "Nama" },
          { key: "description", header: "Penerangan" },
          { key: "dateIncurred", header: "Tarikh", render: (row) => row.dateIncurred || row.otDate },
          { key: "expenseCategory", header: "Kategori", render: (row) => row.expenseCategory || "Kerja Lebih Masa" },
          { key: "location", header: "Lokasi", render: (row) => row.location || "-" },
          { key: "amount", header: "Jumlah", render: (row) => formatCurrency(row.amount) },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={getDisplayStatus(row)} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => updateStatus(row, "Approved")} disabled={row.status === "Approved"}>
                  <Check className="h-3.5 w-3.5" />
                  Lulus
                </Button>
                <Button size="sm" variant="danger" onClick={() => updateStatus(row, "Rejected")} disabled={row.status === "Rejected"}>
                  <X className="h-3.5 w-3.5" />
                  Tolak
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteRequest(row)} disabled={row.status !== "Pending"}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Padam
                </Button>
              </div>
            ),
          },
        ]}
        data={filteredRows}
        emptyMessage="Tiada permohonan OT/Tuntutan."
      />

      <Dialog open={Boolean(viewRequest)}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Butiran Permohonan OT/Tuntutan</DialogTitle>
          </DialogHeader>
          {viewRequest ? (
            <div className="space-y-5 px-6 py-5">
              <div className="grid gap-4 md:grid-cols-4">
                <div>
                  <p className="text-sm text-slate-500">No Permohonan</p>
                  <p className="mt-1 font-semibold text-slate-900">{viewRequest.applicationNo}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pekerja</p>
                  <p className="mt-1 font-semibold text-slate-900">{viewRequest.staffNumber} - {viewRequest.staffName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={getDisplayStatus(viewRequest)} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">No Batch Bayaran Proses Gaji</p>
                  <p className="mt-1 font-semibold text-slate-900">{getDisplayStatus(viewRequest) === "Selesai" ? getPaymentBatchNos(viewRequest).join(", ") : "-"}</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Penerangan</TableHead>
                      <TableHead>Item baris</TableHead>
                      <TableHead>Tarikh ditanggung</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Amaun</TableHead>
                      <TableHead>Kod cukai</TableHead>
                      <TableHead>Kadar cukai</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(Array.isArray(viewRequest.lineItems) && viewRequest.lineItems.length
                      ? viewRequest.lineItems
                      : [
                          {
                            description: viewRequest.description,
                            lineItem: viewRequest.lineItemSummary || viewRequest.lineItems,
                            dateIncurred: viewRequest.dateIncurred || viewRequest.otDate,
                            expenseCategory: viewRequest.expenseCategory || "Kerja Lebih Masa",
                            location: viewRequest.location,
                            amount: viewRequest.baseAmount || viewRequest.amount,
                            taxCode: viewRequest.taxCode,
                            taxRate: viewRequest.taxRate,
                          },
                        ]
                    ).map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.description || "-"}</TableCell>
                        <TableCell>{item.lineItem || "-"}</TableCell>
                        <TableCell>{item.dateIncurred || "-"}</TableCell>
                        <TableCell>{item.expenseCategory || "-"}</TableCell>
                        <TableCell>{item.location || "-"}</TableCell>
                        <TableCell>{formatCurrency(item.amount)}</TableCell>
                        <TableCell>{item.taxCode || "-"}</TableCell>
                        <TableCell>{item.taxRate ?? "0"}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Nota</p>
                  <p className="mt-1 font-semibold text-slate-900">{viewRequest.notes || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Lampiran</p>
                  <p className="mt-1 font-semibold text-slate-900">Tiada lampiran berkaitan dengan permohonan perbelanjaan ini.</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Jumlah</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{formatCurrency(viewRequest.amount)}</p>
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRequest(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
