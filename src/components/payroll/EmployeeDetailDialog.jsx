import { useEffect, useState } from "react";
import { CreditCard, Landmark, ShieldCheck, UserCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/common/StatusBadge";
import { formatCurrency } from "@/utils/payrollUtils";

function normalizeEmployee(record = {}) {
  return {
    staffIdentificationNumber: record.staffIdentificationNumber || record.icNo || "",
    staffName: record.staffName || record.name || "",
    staffNumber: record.staffNumber || record.employeeNo || "",
    tarafLantikan: record.tarafLantikan || record.appointmentType || "",
    epfNo: record.epfNo || record.epfNumber || "",
    hireDate: record.hireDate || record.appointmentDate || "",
    subDeductTotal: record.subDeductTotal ?? "0.00",
    subIncomeTotal: record.subIncomeTotal ?? "0.00",
    subNetTotal: record.subNetTotal ?? "0.00",
    accountNumber: record.accountNumber || record.bankAccountNo || "",
    bankCode: record.bankCode || "",
    jabatan: record.jabatan || record.department || "",
    status: record.status || "TETAP",
    statusGaji: record.statusGaji || record.payrollStatus || "AKTIF",
    jawatan: record.jawatan || record.position || "",
    gajiPokok: Number(record.gajiPokok ?? record.basicSalary ?? 0),
    potonganTetap: Array.isArray(record.potonganTetap) ? record.potonganTetap : [],
    pendapatanTetap: Array.isArray(record.pendapatanTetap) ? record.pendapatanTetap : [],
    sumbanganTetap: Array.isArray(record.sumbanganTetap)
      ? record.sumbanganTetap
      : Array.isArray(record.sumbangan_tetap)
        ? record.sumbangan_tetap
        : [],
  };
}

function InfoGrid({ items }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">{item.value || "-"}</p>
        </div>
      ))}
    </div>
  );
}

function PayrollItemsTable({ items = [], emptyMessage }) {
  return items.length ? (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kod</TableHead>
            <TableHead>Keterangan</TableHead>
            <TableHead>Pusat Kos</TableHead>
            <TableHead>Kod Akaun</TableHead>
            <TableHead className="w-40">Amaun</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={`${item.code || item.description || "item"}-${index}`}>
              <TableCell>{item.code || "-"}</TableCell>
              <TableCell>{item.description || "-"}</TableCell>
              <TableCell>{item.costCentreCode || "-"}</TableCell>
              <TableCell>{item.votCode || "-"}</TableCell>
              <TableCell>{formatCurrency(item.amount || 0)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ) : (
    <p className="text-sm text-slate-500">{emptyMessage}</p>
  );
}

export default function EmployeeDetailDialog({ open, onClose, employee, auditTrail = [] }) {
  const [activeTab, setActiveTab] = useState("maklumat");

  useEffect(() => {
    if (open) setActiveTab("maklumat");
  }, [open, employee?.id]);

  if (!employee) return null;

  const normalized = normalizeEmployee(employee);
  const employeeAudits = auditTrail.filter(
    (item) => item.description?.includes(normalized.staffNumber) || item.newValue?.includes(normalized.staffNumber),
  );

  const tabs = [
    { key: "maklumat", label: "Maklumat Pekerja", icon: UserCircle2 },
    { key: "bank", label: "Maklumat Bank", icon: Landmark },
    { key: "pendapatan", label: "Pendapatan Tetap", icon: CreditCard },
    { key: "potongan", label: "Potongan Tetap", icon: CreditCard },
    { key: "sumbangan", label: "Sumbangan Tetap", icon: CreditCard },
    { key: "audit", label: "Audit Trail", icon: ShieldCheck },
  ];

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-4">
            <span>{normalized.staffName}</span>
            <div className="flex items-center gap-2">
              <StatusBadge status={normalized.status || "Aktif"} />
              <StatusBadge status={normalized.statusGaji === "AKTIF" ? "Aktif" : "Tidak Aktif"} />
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab}>
          <TabsList className="mb-4">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.key} value={tab.key} activeValue={activeTab} onSelect={setActiveTab}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="maklumat" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Maklumat Pekerja</CardTitle>
              </CardHeader>
              <CardContent>
                <InfoGrid
                  items={[
                    { label: "Staff Identification Number", value: normalized.staffIdentificationNumber },
                    { label: "Staff Name", value: normalized.staffName },
                    { label: "Staff Number", value: normalized.staffNumber },
                    { label: "Taraf Lantikan", value: normalized.tarafLantikan },
                    { label: "EPF No", value: normalized.epfNo },
                    { label: "Jabatan", value: normalized.jabatan },
                    { label: "Tarikh Pengambilan", value: normalized.hireDate },
                    { label: "Status", value: normalized.status },
                    { label: "Status Gaji", value: normalized.statusGaji },
                    { label: "Jawatan", value: normalized.jawatan },
                    { label: "Gaji Pokok", value: formatCurrency(normalized.gajiPokok) },
                  ]}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bank" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Maklumat Bank</CardTitle>
              </CardHeader>
              <CardContent>
                <InfoGrid
                  items={[
                    { label: "Account Number", value: normalized.accountNumber },
                    { label: "Bank Code", value: normalized.bankCode },
                  ]}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pendapatan" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Pendapatan Tetap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <PayrollItemsTable items={normalized.pendapatanTetap} emptyMessage="Tiada pendapatan tetap direkodkan." />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="potongan" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Potongan Tetap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <PayrollItemsTable items={normalized.potonganTetap} emptyMessage="Tiada potongan tetap direkodkan." />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sumbangan" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Sumbangan Tetap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <PayrollItemsTable items={normalized.sumbanganTetap} emptyMessage="Tiada sumbangan tetap direkodkan." />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" activeValue={activeTab}>
            <Card>
              <CardHeader>
                <CardTitle>Audit Trail</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {employeeAudits.length ? (
                  employeeAudits.slice(0, 8).map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-medium text-slate-900">{item.action}</p>
                        <p className="text-xs text-slate-500">{item.createdAt}</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">Tiada audit trail khusus untuk pekerja ini buat masa ini.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <button type="button" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700" onClick={onClose}>
            Tutup
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
