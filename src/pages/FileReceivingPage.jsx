import { useEffect, useState } from "react";
import { ClipboardPlus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import ReceiveFileDialog from "@/components/forms/ReceiveFileDialog";
import ReceiveFileSearchDialog from "@/components/forms/ReceiveFileSearchDialog";
import { categories, departments, fileTypes, movementPurposes, officers } from "@/data/dummyData";
import { Button } from "@/components/ui/button";
import { Inbox } from "lucide-react";

export default function FileReceivingPage({ receivingRecords, fileRecords, onReceive }) {
  const [openSearch, setOpenSearch] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(fileRecords[0]);

  useEffect(() => {
    if (!selectedFile && fileRecords.length) {
      setSelectedFile(fileRecords[0]);
    }
  }, [fileRecords, selectedFile]);

  if (!fileRecords.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "Penerimaan Fail"]}
          title="Serahan & Penerimaan Fail"
          description="Rekod fail diserahkan oleh staff dan diterima oleh pegawai untuk pinjaman, semakan atau tindakan jabatan."
        />
        <EmptyState
          icon={Inbox}
          title="Tiada fail untuk diterima"
          description="Daftar fail baharu terlebih dahulu sebelum membuat transaksi penerimaan fail."
        />
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Penerimaan Fail"]}
        title="Serahan & Penerimaan Fail"
        description="Rekod fail diserahkan oleh staff dan diterima oleh pegawai untuk pinjaman, semakan atau tindakan jabatan."
        actionLabel="Rekod Penerimaan"
        actionIcon={ClipboardPlus}
        onAction={() => {
          setSelectedFile(null);
          setOpenSearch(true);
        }}
      />
      <SearchFilterBar
        filters={[
          { type: "select", label: "Kategori Fail", options: categories },
          { type: "select", label: "Jenis Fail", options: fileTypes },
          { type: "select", label: "Jabatan", options: departments },
          { type: "select", label: "Status", options: ["Diterima", "Dalam Semakan"] },
          { type: "input", label: "Tarikh Dari", inputType: "date" },
          { type: "input", label: "Tarikh Hingga", inputType: "date" },
          { type: "select", label: "Pegawai", options: officers },
          { type: "select", label: "Tujuan", options: movementPurposes },
        ]}
      />
      <DataTable
        columns={[
          { key: "receiveNo", header: "No. Terimaan" },
          { key: "fileNo", header: "No. Fail" },
          { key: "title", header: "Tajuk Fail" },
          { key: "referenceNo", header: "No. Rujukan" },
          { key: "receivedFrom", header: "Diserahkan Oleh" },
          { key: "receivedBy", header: "Diterima Oleh" },
          { key: "receivedDateTime", header: "Tarikh Serahan" },
          { key: "purpose", header: "Tujuan" },
          { key: "expectedReturnDate", header: "Tarikh Jangka Pulang" },
          { key: "condition", header: "Keadaan Fail" },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedFile(fileRecords.find((item) => item.fileNo === row.fileNo) || fileRecords[0]);
                  setOpenForm(true);
                }}
              >
                Lihat / Terima
              </Button>
            ),
          },
        ]}
        data={receivingRecords}
      />
      <ReceiveFileSearchDialog
        open={openSearch}
        onClose={() => setOpenSearch(false)}
        fileRecords={fileRecords}
        onSelect={(file) => {
          setSelectedFile(file);
          setOpenSearch(false);
          setOpenForm(true);
        }}
      />
      <ReceiveFileDialog open={openForm} onClose={() => setOpenForm(false)} file={selectedFile} onConfirm={onReceive} />
    </div>
  );
}
