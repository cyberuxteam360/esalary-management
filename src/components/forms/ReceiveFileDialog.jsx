import { useEffect, useState } from "react";
import { toast } from "sonner";
import { checklistItems, movementPurposes, officers, receivingConditions } from "@/data/dummyData";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, SectionCard, Select, Textarea } from "./FormParts";

const createDefaultForm = (selectedFile) => ({
  fileNo: selectedFile?.fileNo || "",
  title: selectedFile?.title || "",
  referenceNo: selectedFile?.referenceNo || "",
  category: selectedFile?.category || "",
  fileType: selectedFile?.fileType || "",
  department: selectedFile?.department || "",
  currentOfficer: selectedFile?.currentOfficer || selectedFile?.responsibleOfficer || "",
  currentLocation: selectedFile?.currentLocation || "",
  currentUnit: selectedFile?.currentUnit || "",
  status: selectedFile?.status || "",
  receivedFrom: selectedFile?.currentOfficer || selectedFile?.responsibleOfficer || officers[0],
  receivedBy: officers[0],
  receiveDateTime: "2026-04-27T09:30",
  purpose: movementPurposes[0],
  condition: receivingConditions[0],
  expectedReturnDate: "2026-05-05",
  notes: "",
});

const defaultChecklistState = checklistItems.reduce((accumulator, item) => ({ ...accumulator, [item]: false }), {});

function InfoRow({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{value || "-"}</div>
    </div>
  );
}

export default function ReceiveFileDialog({ open, onClose, file, onConfirm }) {
  const [form, setForm] = useState(createDefaultForm(file));
  const [checklist, setChecklist] = useState(defaultChecklistState);
  const hasSelectedFile = Boolean(form.fileNo);

  useEffect(() => {
    if (open) {
      setForm(createDefaultForm(file));
      setChecklist(defaultChecklistState);
    }
  }, [file, open]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleChecklist = (item, value) => {
    setChecklist((current) => ({ ...current, [item]: Boolean(value) }));
  };

  const buildPayload = (saveType) => ({
    ...form,
    checklist: checklistItems.filter((item) => checklist[item]),
    transactionStatus: saveType === "draft" ? "Draft" : "Diterima",
  });

  const submitForm = (saveType) => {
    if (!form.fileNo || !form.receivedFrom || !form.receivedBy || !form.receiveDateTime || !form.purpose) {
      toast.error("Sila lengkapkan maklumat penerimaan sebelum simpan.");
      return;
    }

    onConfirm?.(buildPayload(saveType), saveType);
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Form Serahan & Penerimaan Fail</DialogTitle>
          <DialogDescription>Maklumat fail dipaparkan sebagai rujukan. Pengguna hanya perlu mengisi butiran serahan, penerimaan dan catatan transaksi.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <SectionCard title="Maklumat Fail">
            <InfoRow label="No Fail" value={hasSelectedFile ? form.fileNo : ""} />
            <InfoRow label="Tajuk Fail" value={hasSelectedFile ? form.title : ""} />
            <InfoRow label="No Rujukan" value={hasSelectedFile ? form.referenceNo : ""} />
            <InfoRow label="Kategori Fail" value={hasSelectedFile ? form.category : ""} />
            <InfoRow label="Jenis Fail" value={hasSelectedFile ? form.fileType : ""} />
            <InfoRow label="Jabatan" value={hasSelectedFile ? form.department : ""} />
            <InfoRow label="Pegawai" value={hasSelectedFile ? form.currentOfficer : ""} />
            <InfoRow label="Lokasi" value={hasSelectedFile ? form.currentLocation : ""} />
            <InfoRow label="Jabatan / Unit / Bahagian" value={hasSelectedFile ? form.currentUnit : ""} />
            <InfoRow label="Status Fail" value={hasSelectedFile ? form.status : ""} />
          </SectionCard>

          <SectionCard title="Maklumat Penerimaan">
            <Field label="Diserahkan Oleh">
              <Select value={form.receivedFrom} onChange={(event) => updateField("receivedFrom", event.target.value)} disabled={!hasSelectedFile}>
                {officers.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Penerima">
              <Select value={form.receivedBy} onChange={(event) => updateField("receivedBy", event.target.value)} disabled={!hasSelectedFile}>
                {officers.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Tarikh & Masa Serahan">
              <Input type="datetime-local" value={form.receiveDateTime} onChange={(event) => updateField("receiveDateTime", event.target.value)} disabled={!hasSelectedFile} />
            </Field>
            <Field label="Tujuan">
              <Select value={form.purpose} onChange={(event) => updateField("purpose", event.target.value)} disabled={!hasSelectedFile}>
                {movementPurposes.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Keadaan Fail">
              <Select value={form.condition} onChange={(event) => updateField("condition", event.target.value)} disabled={!hasSelectedFile}>
                {receivingConditions.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <div className="space-y-3 md:col-span-2">
              {checklistItems.map((item) => (
                <Checkbox key={item} checked={checklist[item]} onCheckedChange={(value) => handleChecklist(item, value)} label={item} disabled={!hasSelectedFile} />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Catatan Penerimaan">
            <div className="space-y-3 md:col-span-2">
              {checklistItems.map((item) => (
                <Checkbox key={`catatan-${item}`} checked={checklist[item]} onCheckedChange={(value) => handleChecklist(item, value)} label={item} disabled={!hasSelectedFile} />
              ))}
            </div>
            <Field label="Tarikh Jangka Pulang">
              <Input type="date" value={form.expectedReturnDate} onChange={(event) => updateField("expectedReturnDate", event.target.value)} disabled={!hasSelectedFile} />
            </Field>
            <Field label="Catatan" className="md:col-span-2">
              <Textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} placeholder="Catatan tambahan untuk penerimaan fail" disabled={!hasSelectedFile} />
            </Field>
          </SectionCard>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => submitForm("draft")} disabled={!hasSelectedFile}>Draft</Button>
          <Button onClick={() => submitForm("save")} disabled={!hasSelectedFile}>Simpan</Button>
          <Button variant="outline" onClick={() => toast.success("Slip penerimaan simulasi berjaya dipaparkan.")} disabled={!hasSelectedFile}>Slip Penerimaan</Button>
          <Button variant="outline" onClick={onClose}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
