import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck, FileSearch } from "lucide-react";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function FileLoanRequestPage({ fileRecords, loanRequests, onCreateRequest, onDeleteRequest }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFileNo, setSelectedFileNo] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    applicant: "Pn. Nurul Huda",
    unit: "Jabatan JPPH",
    purpose: "Semakan",
    requiredDate: "2026-04-28",
    expectedReturnDate: "2026-05-02",
    notes: "",
  });

  const filteredFiles = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return fileRecords;
    return fileRecords.filter((item) =>
      [item.fileNo, item.title, item.referenceNo, item.accountNo, item.ownerName, item.currentOfficer, item.currentLocation]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [fileRecords, searchTerm]);

  const selectedFile = fileRecords.find((item) => item.fileNo === selectedFileNo);
  const isBorrowed = selectedFile && ["Dipinjam", "Dalam Semakan", "Diterima", "Lewat Dipulangkan"].includes(selectedFile.status);

  if (!fileRecords.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "Pengurusan Fail", "Permohonan Fail"]}
          title="Permohonan Fail"
          description="Pegawai boleh mencari fail, menyemak ketersediaan dan menghantar permohonan untuk menggunakan atau meminjam fail."
        />
        <EmptyState icon={ClipboardCheck} title="Tiada fail untuk dipohon" description="Daftar fail terlebih dahulu sebelum membuat permohonan pinjaman." />
      </div>
    );
  }

  const submitRequest = () => {
    if (!selectedFile) {
      toast.error("Sila pilih fail terlebih dahulu.");
      return;
    }
    onCreateRequest?.({
      fileNo: selectedFile.fileNo,
      title: selectedFile.title,
      referenceNo: selectedFile.referenceNo || "",
      applicant: form.applicant,
      purpose: form.purpose,
      unit: form.unit,
      requiredDate: form.requiredDate,
      expectedReturnDate: form.expectedReturnDate,
      notes: form.notes,
      status: "Menunggu Kelulusan",
    });
    toast.success("Permohonan pinjaman fail berjaya direkodkan.");
    setSelectedFileNo("");
    setSearchTerm("");
    setForm({
      applicant: "Pn. Nurul Huda",
      unit: "Jabatan JPPH",
      purpose: "Semakan",
      requiredDate: "2026-04-28",
      expectedReturnDate: "2026-05-02",
      notes: "",
    });
  };

  const submitWaitingRequest = () => {
    if (!selectedFile) {
      toast.error("Sila pilih fail terlebih dahulu.");
      return;
    }
    onCreateRequest?.({
      fileNo: selectedFile.fileNo,
      title: selectedFile.title,
      referenceNo: selectedFile.referenceNo || "",
      applicant: form.applicant,
      purpose: form.purpose,
      unit: form.unit,
      requiredDate: form.requiredDate,
      expectedReturnDate: form.expectedReturnDate,
      notes: form.notes || "Masuk senarai menunggu kerana fail sedang dipinjam.",
      status: "Menunggu Kelulusan",
      isWaitingList: true,
    });
    toast.success("Permohonan dimasukkan ke senarai menunggu.");
    setSelectedFileNo("");
    setSearchTerm("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Pengurusan Fail", "Permohonan Fail"]}
        title="Permohonan Fail"
        description="Pegawai boleh mencari fail, menyemak ketersediaan dan menghantar permohonan untuk menggunakan atau meminjam fail."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Cari & Pilih Fail</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <FileSearch className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Cari No Fail / Tajuk / No Akaun / Nama Pemilik" className="pl-9" />
            </div>
            <Select value={selectedFileNo} onChange={(event) => setSelectedFileNo(event.target.value)}>
              <option value="">Sila pilih fail</option>
              {filteredFiles.map((item) => (
                <option key={item.fileNo} value={item.fileNo}>
                  {item.fileNo} - {item.title} {item.accountNo ? `(${item.accountNo})` : ""}
                </option>
              ))}
            </Select>

            <div className="grid gap-3 md:grid-cols-2">
              <InfoRow label="Status Ketersediaan" value={selectedFile ? (isBorrowed ? "Tidak Tersedia" : "Tersedia") : "-"} />
              <InfoRow label="No Rujukan" value={selectedFile?.referenceNo || "-"} />
              <InfoRow label="No Akaun" value={selectedFile?.accountNo || "-"} />
              <InfoRow label="Nama Pemilik" value={selectedFile?.ownerName || "-"} />
              <InfoRow label="Pemegang Semasa" value={selectedFile ? selectedFile.currentOfficer || selectedFile.responsibleOfficer : "-"} />
              <InfoRow label="Lokasi Semasa" value={selectedFile?.currentLocation || "-"} />
              <InfoRow label="Tarikh Jangka Pulang" value={selectedFile?.expectedReturnDate || "-"} />
              <InfoRow label="Tindakan" value={selectedFile ? (isBorrowed ? "Tidak boleh mohon / Masuk senarai menunggu" : "Boleh Mohon") : "-"} />
            </div>
            {isBorrowed && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Fail sedang dipegang oleh {selectedFile.currentOfficer || selectedFile.responsibleOfficer}. Jangka pulang: {selectedFile.expectedReturnDate || "-"}.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Borang Permohonan</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FieldLike label="Pegawai Pemohon">
              <Input value={form.applicant} onChange={(event) => setForm((current) => ({ ...current, applicant: event.target.value }))} />
            </FieldLike>
            <FieldLike label="Jabatan / Unit">
              <Input value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} />
            </FieldLike>
            <FieldLike label="Tujuan Pinjaman">
              <Select value={form.purpose} onChange={(event) => setForm((current) => ({ ...current, purpose: event.target.value }))}>
                <option>Semakan</option>
                <option>Penilaian</option>
                <option>Audit</option>
                <option>Kemaskini Maklumat</option>
                <option>Mesyuarat</option>
              </Select>
            </FieldLike>
            <FieldLike label="Tarikh Diperlukan">
              <Input type="date" value={form.requiredDate} onChange={(event) => setForm((current) => ({ ...current, requiredDate: event.target.value }))} />
            </FieldLike>
            <FieldLike label="Tarikh Jangka Pulang">
              <Input type="date" value={form.expectedReturnDate} onChange={(event) => setForm((current) => ({ ...current, expectedReturnDate: event.target.value }))} />
            </FieldLike>
            <FieldLike label="Catatan" className="md:col-span-2">
              <Textarea value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
            </FieldLike>
            <div className="md:col-span-2">
              {isBorrowed ? (
                <Button onClick={submitWaitingRequest} disabled={!selectedFile} variant="outline">Masuk Senarai Menunggu</Button>
              ) : (
                <Button onClick={submitRequest} disabled={!selectedFile}>Hantar Permohonan</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={[
          { key: "requestNo", header: "No Permohonan" },
          { key: "fileNo", header: "No Fail" },
          { key: "referenceNo", header: "No Rujukan" },
          { key: "title", header: "Tajuk Fail" },
          { key: "applicant", header: "Pemohon" },
          { key: "unit", header: "Jabatan / Unit" },
          { key: "purpose", header: "Tujuan Permohonan" },
          { key: "requiredDate", header: "Tarikh Diperlukan" },
          { key: "expectedReturnDate", header: "Tarikh Jangka Pulang" },
          { key: "requestDate", header: "Tarikh Mohon" },
          { key: "status", header: "Status Permohonan", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                {row.status === "Menunggu Kelulusan" ? (
                  <Button size="sm" variant="outline" onClick={() => setDeleteTarget(row)}>
                    Delete
                  </Button>
                ) : null}
                <span className="self-center text-sm text-slate-500">{row.status === "Selesai" ? "Selesai" : "Semak di Pengesahan Permohonan"}</span>
              </div>
            ),
          },
        ]}
        data={loanRequests}
        emptyMessage="Belum ada permohonan pinjaman fail."
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Permohonan"
        description={`Adakah anda pasti untuk memadam permohonan ${deleteTarget?.requestNo}? Hanya permohonan yang masih menunggu kelulusan boleh dipadam.`}
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteRequest?.(deleteTarget?.id);
          toast.success(`Permohonan ${deleteTarget?.requestNo} berjaya dipadam.`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{value || "-"}</div>
    </div>
  );
}

function FieldLike({ label, className = "", children }) {
  return (
    <div className={className}>
      <div className="text-sm font-medium text-slate-700">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
