import { useEffect, useState } from "react";
import { toast } from "sonner";
import { checklistItems, officers, returnConditions } from "@/data/dummyData";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, SectionCard, Select, Textarea } from "./FormParts";

const defaultChecklistState = checklistItems.reduce((accumulator, item) => ({ ...accumulator, [item]: false }), {});

const createDefaultForm = (selectedFile, receivingRecord) => ({
  lookupReceiveNo: receivingRecord?.receiveNo || "",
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
  receivedFrom: receivingRecord?.receivedFrom || "",
  receivedBy: receivingRecord?.receivedBy || "",
  receiveDateTime: receivingRecord?.receivedDateTime?.replace(" ", "T") || "",
  purpose: receivingRecord?.purpose || "",
  receiveCondition: receivingRecord?.condition || "",
  returnFrom: selectedFile?.currentOfficer || receivingRecord?.receivedBy || officers[0],
  returnTo: selectedFile?.responsibleOfficer || officers[0],
  returnDateTime: "2026-04-27T15:30",
  returnCondition: returnConditions[0],
  notes: "",
});

function InfoRow({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{value || "-"}</div>
    </div>
  );
}

export default function ReturnFileDialog({ open, onClose, file, receivingRecord, onConfirm }) {
  const [form, setForm] = useState(createDefaultForm(file, receivingRecord));
  const [checklist, setChecklist] = useState(defaultChecklistState);
  const hasSelectedRecord = Boolean(form.lookupReceiveNo);

  useEffect(() => {
    if (open) {
      setForm(createDefaultForm(file, receivingRecord));
      setChecklist(defaultChecklistState);
    }
  }, [file, open, receivingRecord]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleChecklist = (item, value) => {
    setChecklist((current) => ({ ...current, [item]: Boolean(value) }));
  };

  const buildPayload = (saveType) => ({
    ...form,
    checklist: checklistItems.filter((item) => checklist[item]),
    transactionStatus: saveType === "draft" ? "Draft" : "Dipulangkan",
  });

  const submitForm = (saveType) => {
    if (!form.fileNo || !form.lookupReceiveNo || !form.returnFrom || !form.returnTo || !form.returnDateTime) {
      toast.error("Sila lengkapkan maklumat pemulangan sebelum simpan.");
      return;
    }

    onConfirm?.(buildPayload(saveType), saveType);
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Form Pemulangan Fail</DialogTitle>
          <DialogDescription>Maklumat fail dan terimaan dipaparkan sebagai rujukan. Pengguna hanya perlu mengisi butiran pemulangan dan catatan transaksi.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <SectionCard title="Maklumat Fail">
            <InfoRow label="No Fail" value={hasSelectedRecord ? form.fileNo : ""} />
            <InfoRow label="Tajuk Fail" value={hasSelectedRecord ? form.title : ""} />
            <InfoRow label="No Rujukan" value={hasSelectedRecord ? form.referenceNo : ""} />
            <InfoRow label="Kategori Fail" value={hasSelectedRecord ? form.category : ""} />
            <InfoRow label="Jenis Fail" value={hasSelectedRecord ? form.fileType : ""} />
            <InfoRow label="Jabatan" value={hasSelectedRecord ? form.department : ""} />
            <InfoRow label="Pegawai" value={hasSelectedRecord ? form.currentOfficer : ""} />
            <InfoRow label="Lokasi" value={hasSelectedRecord ? form.currentLocation : ""} />
            <InfoRow label="Jabatan / Unit / Bahagian" value={hasSelectedRecord ? form.currentUnit : ""} />
            <InfoRow label="Status Fail" value={hasSelectedRecord ? form.status : ""} />
          </SectionCard>

          <SectionCard title="Maklumat Penerimaan">
            <InfoRow label="No Terimaan" value={hasSelectedRecord ? form.lookupReceiveNo : ""} />
            <InfoRow label="Daripada" value={hasSelectedRecord ? form.receivedFrom : ""} />
            <InfoRow label="Penerima" value={hasSelectedRecord ? form.receivedBy : ""} />
            <InfoRow label="Tarikh & Masa" value={hasSelectedRecord ? form.receiveDateTime.replace("T", " ") : ""} />
            <InfoRow label="Tujuan" value={hasSelectedRecord ? form.purpose : ""} />
            <InfoRow label="Keadaan Fail" value={hasSelectedRecord ? form.receiveCondition : ""} />
          </SectionCard>

          <SectionCard title="Maklumat Pemulangan">
            <Field label="Daripada">
              <Select value={form.returnFrom} onChange={(event) => updateField("returnFrom", event.target.value)} disabled={!hasSelectedRecord}>
                {officers.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Penerima">
              <Select value={form.returnTo} onChange={(event) => updateField("returnTo", event.target.value)} disabled={!hasSelectedRecord}>
                {officers.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Tarikh & Masa">
              <Input type="datetime-local" value={form.returnDateTime} onChange={(event) => updateField("returnDateTime", event.target.value)} disabled={!hasSelectedRecord} />
            </Field>
            <Field label="Keadaan Fail">
              <Select value={form.returnCondition} onChange={(event) => updateField("returnCondition", event.target.value)} disabled={!hasSelectedRecord}>
                {returnConditions.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <div className="space-y-3 md:col-span-2">
              {checklistItems.map((item) => (
                <Checkbox key={`return-${item}`} checked={checklist[item]} onCheckedChange={(value) => handleChecklist(item, value)} label={item} disabled={!hasSelectedRecord} />
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Catatan Pemulangan">
            <Field label="Catatan Ringkas" className="md:col-span-2">
              <Textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} placeholder="Catatan ringkas pemulangan fail" disabled={!hasSelectedRecord} />
            </Field>
            <div className="space-y-3 md:col-span-2">
              {checklistItems.map((item) => (
                <Checkbox key={`close-${item}`} checked={checklist[item]} onCheckedChange={(value) => handleChecklist(item, value)} label={item} disabled={!hasSelectedRecord} />
              ))}
            </div>
          </SectionCard>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => submitForm("draft")} disabled={!hasSelectedRecord}>Draft</Button>
          <Button onClick={() => submitForm("save")} disabled={!hasSelectedRecord}>Simpan</Button>
          <Button variant="outline" onClick={() => toast.success("Slip pemulangan simulasi berjaya dipaparkan.")} disabled={!hasSelectedRecord}>Slip Pemulangan</Button>
          <Button variant="outline" onClick={onClose}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
