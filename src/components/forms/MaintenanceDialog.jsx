import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, SectionCard, Select, Textarea } from "./FormParts";

export default function MaintenanceDialog({
  open,
  onClose,
  title,
  description,
  fields = [],
  initialValues = {},
  mode = "add",
  onSave,
}) {
  const [formData, setFormData] = useState(initialValues);

  useEffect(() => {
    setFormData(initialValues);
  }, [initialValues, open]);

  const updateField = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSave = () => {
    onSave?.(formData);
    toast.success(mode === "edit" ? "Rekod berjaya dikemaskini." : "Rekod baharu berjaya ditambah.");
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description || "Simulasi tambah atau kemaskini data asas modul."}</DialogDescription>
        </DialogHeader>
        <div className="p-6">
          <SectionCard title="Maklumat Rekod">
            {fields.map((field) => (
              <Field key={field.name} label={field.label} className={field.className}>
                {field.type === "select" ? (
                  <Select value={formData[field.name] || ""} onChange={(event) => updateField(field.name, event.target.value)}>
                    {field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                ) : field.type === "textarea" ? (
                  <Textarea
                    value={formData[field.name] || ""}
                    onChange={(event) => updateField(field.name, event.target.value)}
                  />
                ) : (
                  <Input
                    value={formData[field.name] || ""}
                    onChange={(event) => updateField(field.name, event.target.value)}
                    type={field.type || "text"}
                  />
                )}
              </Field>
            ))}
          </SectionCard>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>{mode === "edit" ? "Simpan Kemaskini" : "Simpan Rekod"}</Button>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
