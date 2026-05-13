import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { categories, departments, fileStatuses, fileTypes, locations, officers, checklistItems, units } from "@/data/dummyData";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, SectionCard, Select, Textarea } from "./FormParts";

const createDefaultForm = () => ({
  fileNo: "",
  title: "",
  referenceNo: "",
  category: categories[0],
  fileType: fileTypes[0],
  year: "2026",
  sourceSystem: "Manual",
  oldFileNo: "",
  accountNo: "",
  propertyNo: "",
  ownerName: "",
  ownerType: "Individu",
  propertyAddress: "",
  department: departments[0],
  responsibleOfficer: officers[0],
  currentLocation: locations[0],
  cabinetNo: "",
  rackNo: "",
  currentUnit: units[0],
  status: "Dalam Simpanan",
  notes: "",
  attachmentCount: "0",
});

const defaultChecklistState = checklistItems.reduce((accumulator, item) => ({ ...accumulator, [item]: false }), {});

export default function FileFormDialog({ open, onClose, onSave, initialData, mode = "add" }) {
  const defaultForm = useMemo(() => createDefaultForm(), []);
  const [form, setForm] = useState(defaultForm);
  const [checklist, setChecklist] = useState(defaultChecklistState);

  useEffect(() => {
    if (open) {
      setForm(initialData ? { ...defaultForm, ...initialData } : defaultForm);
      setChecklist(initialData?.checklist?.length
        ? checklistItems.reduce((accumulator, item) => ({ ...accumulator, [item]: initialData.checklist.includes(item) }), {})
        : defaultChecklistState);
    }
  }, [defaultForm, initialData, open]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleChecklist = (item, value) => {
    setChecklist((current) => ({ ...current, [item]: Boolean(value) }));
  };

  const buildPayload = (saveType) => ({
    ...form,
    status: saveType === "draft" ? "Draft" : form.status || "Daftar",
    checklist: checklistItems.filter((item) => checklist[item]),
  });

  const submitForm = (saveType) => {
    if (!form.title || !form.referenceNo || !form.category || !form.fileType || !form.department || !form.responsibleOfficer || !form.currentLocation) {
      toast.error("Sila lengkapkan maklumat utama fail sebelum simpan.");
      return;
    }

    onSave?.(buildPayload(saveType), saveType);
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Kemaskini Daftar Fail" : "Daftar Fail Baharu"}</DialogTitle>
          <DialogDescription>Maklumat teras sahaja dipaparkan supaya flow pendaftaran fail mudah difahami dan boleh diperluas kemudian.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <SectionCard title="Maklumat Asas Fail">
            <Field label="No Fail">
              <Input value={form.fileNo} onChange={(event) => updateField("fileNo", event.target.value)} placeholder="Biarkan kosong untuk auto jana" />
            </Field>
            <Field label="Tajuk Fail">
              <Input value={form.title} onChange={(event) => updateField("title", event.target.value)} placeholder="Masukkan tajuk fail" />
            </Field>
            <Field label="Kategori Fail">
              <Select value={form.category} onChange={(event) => updateField("category", event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Jenis Fail">
              <Select value={form.fileType} onChange={(event) => updateField("fileType", event.target.value)}>
                {fileTypes.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Tahun Fail">
              <Input value={form.year} onChange={(event) => updateField("year", event.target.value)} placeholder="Contoh: 2026" />
            </Field>
            <Field label="Sumber Data">
              <Select value={form.sourceSystem} onChange={(event) => updateField("sourceSystem", event.target.value)}>
                <option>Manual</option>
                <option>IRMS</option>
              </Select>
            </Field>
            {form.sourceSystem === "IRMS" && (
              <Field label="No Fail Lama IRMS">
                <Input value={form.oldFileNo} onChange={(event) => updateField("oldFileNo", event.target.value)} placeholder="Contoh: IRMS-2019-1001" />
              </Field>
            )}
            <Field label="Jabatan">
              <Select value={form.department} onChange={(event) => updateField("department", event.target.value)}>
                {departments.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
          </SectionCard>

          <SectionCard title="Maklumat Asas Tambahan">
            <Field label="No Akaun">
              <Input value={form.accountNo} onChange={(event) => updateField("accountNo", event.target.value)} placeholder="No akaun cukai/sewa jika berkaitan" />
            </Field>
            <Field label="No Rujukan">
              <Input value={form.referenceNo} onChange={(event) => updateField("referenceNo", event.target.value)} placeholder="Contoh: JPPH/2026/001" />
            </Field>
          </SectionCard>

          <SectionCard title="Maklumat Lokasi & Pegawai">
            <Field label="Pegawai">
              <Select value={form.responsibleOfficer} onChange={(event) => updateField("responsibleOfficer", event.target.value)}>
                {officers.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Lokasi">
              <Select value={form.currentLocation} onChange={(event) => updateField("currentLocation", event.target.value)}>
                {locations.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Kabinet">
              <Input value={form.cabinetNo} onChange={(event) => updateField("cabinetNo", event.target.value)} placeholder="Contoh: Kabinet A" />
            </Field>
            <Field label="Rak / Kotak">
              <Input value={form.rackNo} onChange={(event) => updateField("rackNo", event.target.value)} placeholder="Contoh: Rak 1 / Kotak 03" />
            </Field>
            <Field label="Jabatan / Unit / Bahagian">
              <Select value={form.currentUnit} onChange={(event) => updateField("currentUnit", event.target.value)}>
                {units.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="Status Fail">
              <Select value={form.status} onChange={(event) => updateField("status", event.target.value)}>
                {fileStatuses.map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
          </SectionCard>

          <SectionCard title="Catatan Fail">
            <Field label="Catatan Ringkas" className="md:col-span-2">
              <Textarea value={form.notes} onChange={(event) => updateField("notes", event.target.value)} placeholder="Catatan ringkas untuk rujukan operasi" />
            </Field>
            <Field label="Lampiran">
              <Input type="number" min="0" value={form.attachmentCount} onChange={(event) => updateField("attachmentCount", event.target.value)} placeholder="Bilangan lampiran" />
            </Field>
            <div className="space-y-3 md:col-span-2">
              {checklistItems.map((item) => (
                <Checkbox key={item} checked={checklist[item]} onCheckedChange={(value) => handleChecklist(item, value)} label={item} />
              ))}
            </div>
          </SectionCard>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => submitForm("draft")}>Draft</Button>
          <Button onClick={() => submitForm("save")}>Simpan</Button>
          <Button variant="outline" onClick={() => toast.success("Slip daftar fail simulasi berjaya dipaparkan.")}>Slip</Button>
          <Button variant="outline" onClick={onClose}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
