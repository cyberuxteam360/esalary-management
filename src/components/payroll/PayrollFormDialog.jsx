import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/forms/FormParts";

function buildGenericErrors(fields, values) {
  return fields.reduce((acc, field) => {
    if (field.required && !String(values[field.name] ?? "").trim()) {
      acc[field.name] = `${field.label} adalah wajib.`;
    }
    return acc;
  }, {});
}

export default function PayrollFormDialog({
  open,
  onClose,
  title,
  description,
  fields,
  initialValues,
  onSubmit,
  validate,
  submitLabel = "Simpan",
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(initialValues);
    setErrors({});
  }, [initialValues, open]);

  const updateField = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleReset = () => {
    setFormData(initialValues);
    setErrors({});
  };

  const handleSubmit = () => {
    const genericErrors = buildGenericErrors(fields, formData);
    const customErrors = validate ? validate(formData) : {};
    const nextErrors = { ...genericErrors, ...customErrors };
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 md:grid-cols-2">
          {fields.map((field) => (
            <Field key={field.name} label={field.label} className={field.className}>
              {field.type === "select" ? (
                <Select value={formData[field.name] ?? ""} onChange={(event) => updateField(field.name, event.target.value)}>
                  <option value="">{field.placeholder || `Pilih ${field.label}`}</option>
                  {(field.options || []).map((option) => (
                    <option key={option.value || option} value={option.value || option}>
                      {option.label || option}
                    </option>
                  ))}
                </Select>
              ) : field.type === "textarea" ? (
                <Textarea
                  value={formData[field.name] ?? ""}
                  onChange={(event) => updateField(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  rows={field.rows || 4}
                />
              ) : (
                <Input
                  type={field.type || "text"}
                  value={formData[field.name] ?? ""}
                  onChange={(event) => updateField(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  min={field.min}
                  step={field.step}
                />
              )}
              {errors[field.name] ? <p className="mt-1 text-xs text-rose-600">{errors[field.name]}</p> : null}
            </Field>
          ))}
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

