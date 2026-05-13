import { useMemo, useState } from "react";
import { FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import FileFormDialog from "@/components/forms/FileFormDialog";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { categories, locations, officers } from "@/data/dummyData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FolderPlus } from "lucide-react";
import { isOverdueFile } from "@/lib/utils";

export default function FileRegistrationPage({ fileRecords, onSelectMovement, onSaveFile, onArchiveFile, onDeleteFile }) {
  const [openForm, setOpenForm] = useState(false);
  const [search, setSearch] = useState("");
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const filtered = useMemo(
    () =>
      fileRecords.filter((item) =>
        [item.fileNo, item.title, item.ownerName, item.accountNo].some((value) => value?.toLowerCase().includes(search.toLowerCase())),
      ),
    [fileRecords, search],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Daftar Fail"]}
        title="Daftar Fail"
        description="Daftar fail baharu, kemaskini maklumat fail sedia ada dan semak lokasi simpanan semasa."
        actionLabel="Daftar Fail Baharu"
        actionIcon={FilePlus2}
        onAction={() => setOpenForm(true)}
      />
      <SearchFilterBar
        onSearchChange={setSearch}
        filters={[
          { type: "select", label: "Kategori", options: categories },
          { type: "select", label: "Status", options: ["Draft", "Aktif", "Dalam Simpanan", "Diterima", "Dipinjam", "Dalam Semakan", "Dipulangkan", "Lewat Dipulangkan", "Arkib", "Hilang / Perlu Semakan"] },
          { type: "select", label: "Lokasi", options: locations },
          { type: "input", label: "Tahun" },
          { type: "select", label: "Pegawai", options: officers },
          { type: "select", label: "Sumber Data", options: ["Manual", "IRMS"] },
        ]}
      />
      {filtered.length ? (
        <DataTable
          columns={[
            {
              key: "fileNo",
              header: "No Fail",
              render: (row) => (
                <div className="space-y-1">
                  <div className="font-semibold text-primary">{row.fileNo}</div>
                  {row.sourceSystem === "IRMS" && <Badge className="border-cyan-200 bg-cyan-50 text-cyan-700">IRMS</Badge>}
                </div>
              ),
            },
            { key: "title", header: "Tajuk Fail" },
            { key: "referenceNo", header: "No Rujukan" },
            { key: "category", header: "Kategori Fail" },
            { key: "fileType", header: "Jenis Fail" },
            { key: "department", header: "Jabatan" },
            { key: "responsibleOfficer", header: "Pegawai" },
            { key: "currentLocation", header: "Lokasi" },
            { key: "currentUnit", header: "Jabatan / Unit / Bahagian" },
            { key: "status", header: "Status Fail", render: (row) => <StatusBadge status={isOverdueFile(row) ? "Lewat Dipulangkan" : row.status} hasIssue={row.hasIssue} /> },
            {
              key: "action",
              header: "Tindakan",
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingRecord(row);
                      setOpenForm(true);
                    }}
                  >
                    Lihat / Kemaskini
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setDeleteTarget(row)}>
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
          data={filtered}
        />
      ) : (
        <EmptyState
          icon={FolderPlus}
          title="Tiada rekod fail"
          description="Modul bermula tanpa data. Tekan butang Daftar Fail Baharu untuk mula key-in rekod pertama anda."
          actionLabel="Daftar Fail Baharu"
          onAction={() => {
            setEditingRecord(null);
            setOpenForm(true);
          }}
        />
      )}
      <FileFormDialog
        open={openForm}
        onClose={() => {
          setOpenForm(false);
          setEditingRecord(null);
        }}
        onSave={(formData, saveType) => {
          onSaveFile?.(formData, saveType, editingRecord);
          setEditingRecord(null);
        }}
        initialData={editingRecord}
        mode={editingRecord ? "edit" : "add"}
      />
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Arkibkan Fail"
        description={`Adakah anda pasti untuk mengarkibkan fail ${archiveTarget?.fileNo}? Tindakan ini akan mengehadkan transaksi terima dan pulang.`}
        confirmLabel="Arkibkan"
        danger
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => {
          onArchiveFile?.(archiveTarget);
          toast.success(`Fail ${archiveTarget?.fileNo} berjaya ditandakan sebagai arkib.`);
          setArchiveTarget(null);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Fail"
        description={`Adakah anda pasti untuk memadam rekod fail ${deleteTarget?.fileNo}? Semua rekod pergerakan, penerimaan, pemulangan dan audit berkaitan juga akan dipadam.`}
        confirmLabel="Delete"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          onDeleteFile?.(deleteTarget);
          toast.success(`Rekod fail ${deleteTarget?.fileNo} berjaya dipadam.`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
