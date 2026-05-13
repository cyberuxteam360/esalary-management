import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input } from "./FormParts";
import DataTable from "@/components/common/DataTable";

export default function ReceiveFileSearchDialog({ open, onClose, fileRecords = [], onSelect }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFiles = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return fileRecords;
    return fileRecords.filter((item) =>
      [item.fileNo, item.title, item.referenceNo, item.category, item.department]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [fileRecords, searchTerm]);

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle>Carian Maklumat Fail</DialogTitle>
          <DialogDescription>Cari fail dahulu dan pilih satu rekod sebelum meneruskan ke form penerimaan.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Field label="Carian No Fail / Tajuk / No Rujukan">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Contoh: JP-2026-0001, tajuk fail atau no rujukan"
                  className="pl-9"
                />
              </div>
            </Field>
          </div>

          <DataTable
            columns={[
              { key: "fileNo", header: "No Fail" },
              { key: "title", header: "Tajuk Fail" },
              { key: "referenceNo", header: "No Rujukan" },
              { key: "category", header: "Kategori Fail" },
              { key: "fileType", header: "Jenis Fail" },
              { key: "department", header: "Jabatan" },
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
                    Pilih Fail
                  </Button>
                ),
              },
            ]}
            data={filteredFiles}
            emptyMessage="Tiada fail dijumpai untuk carian ini."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setSearchTerm(""); onClose?.(); }}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
