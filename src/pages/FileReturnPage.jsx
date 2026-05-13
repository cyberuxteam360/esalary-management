import { useMemo, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import ReturnFileDialog from "@/components/forms/ReturnFileDialog";
import ReturnFileSearchDialog from "@/components/forms/ReturnFileSearchDialog";
import { categories, departments, fileTypes, officers } from "@/data/dummyData";
import { Button } from "@/components/ui/button";
import { ArchiveRestore } from "lucide-react";
import { isOverdueFile } from "@/lib/utils";

export default function FileReturnPage({ fileRecords, receivingRecords, onReturn }) {
  const [openSearch, setOpenSearch] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedReceivingRecord, setSelectedReceivingRecord] = useState(null);
  const borrowList = useMemo(
    () => fileRecords.filter((item) => ["Dipinjam", "Diterima", "Dalam Semakan", "Lewat Dipulangkan"].includes(item.status)),
    [fileRecords],
  );
  const overdueCount = borrowList.filter((item) => isOverdueFile(item)).length;
  if (!borrowList.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "Pemulangan Fail"]}
          title="Pemulangan Fail"
          description="Rekod pemulangan fail dan pastikan fail disimpan semula di lokasi yang betul."
        />
        <EmptyState
          icon={ArchiveRestore}
          title="Tiada fail untuk dipulangkan"
          description="Semua fail yang dipinjam atau diterima telah ditutup, atau belum ada transaksi aktif."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Pemulangan Fail"]}
        title="Pemulangan Fail"
        description="Rekod pemulangan fail dan pastikan fail disimpan semula di lokasi yang betul."
        actionLabel="Rekod Pemulangan"
        actionIcon={RotateCcw}
        onAction={() => {
          setSelectedFile(null);
          setSelectedReceivingRecord(null);
          setOpenSearch(true);
        }}
      />
      {overdueCount > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            Terdapat {overdueCount} fail lewat dipulangkan melebihi tarikh jangka pulang.
          </div>
        </div>
      )}
      <SearchFilterBar
        filters={[
          { type: "select", label: "Kategori Fail", options: categories },
          { type: "select", label: "Jenis Fail", options: fileTypes },
          { type: "select", label: "Jabatan", options: departments },
          { type: "select", label: "Status Lewat", options: ["Semua", "Lewat", "Tidak Lewat"] },
          { type: "select", label: "Pegawai", options: officers },
          { type: "input", label: "Tarikh Jangka Pulang", inputType: "date" },
        ]}
      />
      <DataTable
        columns={[
          { key: "fileNo", header: "No. Fail" },
          { key: "title", header: "Tajuk Fail" },
          { key: "referenceNo", header: "No. Rujukan" },
          { key: "currentOfficer", header: "Dipinjam / Diterima Oleh" },
          { key: "lastMovementDate", header: "Tarikh Pinjam / Terima" },
          { key: "tempoh", header: "Tempoh Hari", render: () => "5 hari" },
          { key: "expectedReturnDate", header: "Tarikh Jangka Pulang" },
          { key: "statusLate", header: "Status Lewat", render: (row) => <StatusBadge status={isOverdueFile(row) ? "Lewat Dipulangkan" : row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedFile(row);
                  setSelectedReceivingRecord(receivingRecords.find((item) => item.fileNo === row.fileNo) || null);
                  setOpenForm(true);
                }}
              >
                Pulang
              </Button>
            ),
          },
        ]}
        data={borrowList}
      />
      <ReturnFileSearchDialog
        open={openSearch}
        onClose={() => setOpenSearch(false)}
        receivingRecords={receivingRecords.filter((item) => item.status !== "Draft")}
        onSelect={(record) => {
          setSelectedReceivingRecord(record);
          setSelectedFile(fileRecords.find((item) => item.fileNo === record.fileNo) || null);
          setOpenSearch(false);
          setOpenForm(true);
        }}
      />
      <ReturnFileDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        file={selectedFile}
        receivingRecord={selectedReceivingRecord}
        onConfirm={onReturn}
      />
    </div>
  );
}
