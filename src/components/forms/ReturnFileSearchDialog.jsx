import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input } from "./FormParts";
import DataTable from "@/components/common/DataTable";

export default function ReturnFileSearchDialog({ open, onClose, receivingRecords = [], onSelect }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRecords = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return receivingRecords;
    return receivingRecords.filter((item) =>
      [item.receiveNo, item.fileNo, item.referenceNo, item.title, item.receivedBy, item.receivedFrom, item.purpose]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [receivingRecords, searchTerm]);

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle>Carian Rekod Penerimaan</DialogTitle>
          <DialogDescription>Cari rekod terimaan dahulu dan pilih satu rekod sebelum meneruskan ke form pemulangan.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Field label="Carian No Terimaan / No Fail / Tajuk">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Contoh: TRM-2026-0001, JP-2026-0001 atau tajuk fail"
                  className="pl-9"
                />
              </div>
            </Field>
          </div>

          <DataTable
            columns={[
              { key: "receiveNo", header: "No Terimaan" },
              { key: "fileNo", header: "No Fail" },
              { key: "referenceNo", header: "No Rujukan" },
              { key: "title", header: "Tajuk Fail" },
              { key: "receivedFrom", header: "Daripada" },
              { key: "receivedBy", header: "Penerima" },
              { key: "receivedDateTime", header: "Tarikh Terimaan" },
              { key: "purpose", header: "Tujuan" },
              {
                key: "action",
                header: "Tindakan",
                render: (row) => (
                  <Button
                    size="sm"
                    onClick={() => {
                      onSelect?.(row);
                      setSearchTerm("");
                    }}
                  >
                    Pilih Rekod
                  </Button>
                ),
              },
            ]}
            data={filteredRecords}
            emptyMessage="Tiada rekod terimaan dijumpai untuk carian ini."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setSearchTerm(""); onClose?.(); }}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
