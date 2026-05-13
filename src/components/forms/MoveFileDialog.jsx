import { locations, officers } from "@/data/dummyData";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, SectionCard, Select, Textarea } from "./FormParts";
import { useEffect, useState } from "react";

export default function MoveFileDialog({ open, onClose, file, mode = "lokasi", onConfirm }) {
  const selectedFile = file || {};
  const isLocation = mode === "lokasi";
  const [form, setForm] = useState({
    newLocation: selectedFile.currentLocation || locations[0],
    newOfficer: selectedFile.currentOfficer || selectedFile.responsibleOfficer || officers[0],
    newUnit: selectedFile.currentUnit || "Unit Penilaian",
    cabinetRack: selectedFile.currentLocation || "Kabinet B / Rak 3",
    reason: "Kemaskini pemegang fail bagi tindakan operasi semasa.",
  });

  useEffect(() => {
    if (open) {
      setForm({
        newLocation: selectedFile.currentLocation || locations[0],
        newOfficer: selectedFile.currentOfficer || selectedFile.responsibleOfficer || officers[0],
        newUnit: selectedFile.currentUnit || "Unit Penilaian",
        cabinetRack: selectedFile.currentLocation || "Kabinet B / Rak 3",
        reason: "Kemaskini pemegang fail bagi tindakan operasi semasa.",
      });
    }
  }, [open, selectedFile.currentLocation, selectedFile.currentOfficer, selectedFile.currentUnit, selectedFile.responsibleOfficer]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <Dialog open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isLocation ? "Tukar Lokasi Fail" : "Tukar Pegawai Fail"}</DialogTitle>
          <DialogDescription>Perubahan ini akan direkodkan dalam sejarah pergerakan fail untuk tujuan audit.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <SectionCard title="Maklumat Semasa">
            <Field label="No. Fail"><Input defaultValue={selectedFile.fileNo || ""} readOnly /></Field>
            <Field label="Tajuk Fail"><Input defaultValue={selectedFile.title || ""} readOnly /></Field>
            <Field label="Lokasi Semasa"><Input defaultValue={selectedFile.currentLocation || ""} readOnly /></Field>
            <Field label="Pegawai Semasa"><Input defaultValue={selectedFile.currentOfficer || ""} readOnly /></Field>
          </SectionCard>
          <SectionCard title={isLocation ? "Lokasi Baharu" : "Pegawai Baharu"}>
            {isLocation ? (
              <>
                <Field label="Lokasi Baharu">
                  <Select value={form.newLocation} onChange={(event) => updateField("newLocation", event.target.value)}>
                    {locations.map((item) => <option key={item}>{item}</option>)}
                  </Select>
                </Field>
                <Field label="Kabinet / Rak"><Input value={form.cabinetRack} onChange={(event) => updateField("cabinetRack", event.target.value)} /></Field>
              </>
            ) : (
              <>
                <Field label="Pegawai Baharu">
                  <Select value={form.newOfficer} onChange={(event) => updateField("newOfficer", event.target.value)}>
                    {officers.map((item) => <option key={item}>{item}</option>)}
                  </Select>
                </Field>
                <Field label="Unit Baharu">
                  <Select value={form.newUnit} onChange={(event) => updateField("newUnit", event.target.value)}>
                    <option>Unit Penilaian</option><option>Kaunter Hasil</option><option>Unit Pengurusan Harta</option><option>Jabatan Kewangan</option><option>Jabatan JPPH</option>
                  </Select>
                </Field>
              </>
            )}
            <Field label="Sebab / Tujuan" className="md:col-span-2"><Textarea value={form.reason} onChange={(event) => updateField("reason", event.target.value)} /></Field>
          </SectionCard>
        </div>
        <DialogFooter>
          <Button onClick={() => { onConfirm?.(form); onClose(); }}>
            Simpan Perubahan
          </Button>
          <Button variant="outline" onClick={onClose}>Batal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
