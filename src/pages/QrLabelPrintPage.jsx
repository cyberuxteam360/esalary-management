import { useMemo, useState } from "react";
import { Printer, QrCode } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function QrLabelPrintPage({ fileRecords }) {
  const [selected, setSelected] = useState([]);
  const selectedFiles = useMemo(() => fileRecords.filter((item) => selected.includes(item.fileNo)), [fileRecords, selected]);

  if (!fileRecords.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "QR Pintar", "Cetak Label QR"]}
          title="Cetak Label QR"
          description="Menu ini digunakan jika anda mahu sediakan label QR fizikal pada fail supaya proses scan menjadi lebih pantas dan kurang key-in manual."
        />
        <EmptyState icon={QrCode} title="Tiada fail untuk label QR" description="Daftar fail terlebih dahulu sebelum mencetak label QR." />
      </div>
    );
  }

  const toggleSelection = (fileNo) => {
    setSelected((current) => (current.includes(fileNo) ? current.filter((item) => item !== fileNo) : [...current, fileNo]));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "QR Pintar", "Cetak Label QR"]}
        title="Cetak Label QR"
        description="Cetak label QR untuk fail fizikal yang kerap bergerak. Jika tidak mahu cetak lagi, pengguna masih boleh guna input `No Fail` secara manual dalam menu `Scan QR`."
        actionLabel="Cetak Label QR"
        actionIcon={Printer}
        onAction={() => toast.success(`Pratonton cetakan untuk ${selectedFiles.length} label QR berjaya dijana.`)}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Panduan Ringkas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>Pilih fail yang mahu dilabel, semak pratonton, cetak label, kemudian tampal pada kulit fail fizikal.</p>
            <p>Selepas label ditampal, pengguna boleh terus gunakan menu `Scan QR` untuk mempercepat proses harian tanpa isi semula maklumat fail.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wajib atau Tidak?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>`Tidak wajib` untuk semua rekod. Jabatan masih boleh gunakan carian manual berdasarkan `No Fail`.</p>
            <p>`Sangat disyorkan` untuk fail fizikal yang kerap dipinjam, dipulangkan, dipindah lokasi atau diaudit kerana ia paling membantu mengurangkan key-in manual.</p>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={[
          {
            key: "select",
            header: "Pilih",
            render: (row) => (
              <Checkbox checked={selected.includes(row.fileNo)} onCheckedChange={() => toggleSelection(row.fileNo)} />
            ),
          },
          { key: "fileNo", header: "No Fail" },
          { key: "referenceNo", header: "No Rujukan" },
          { key: "title", header: "Tajuk Fail" },
          { key: "category", header: "Kategori" },
          { key: "currentLocation", header: "Lokasi" },
          { key: "department", header: "Jabatan" },
        ]}
        data={fileRecords}
      />

      <Card>
        <CardHeader>
          <CardTitle>Pratonton Label QR</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {selectedFiles.length ? selectedFiles.map((file) => (
              <div key={file.fileNo} className="break-inside-avoid rounded-xl border border-slate-300 bg-white p-4 print:shadow-none">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-bold text-slate-800">[LOGO MBSJ]</div>
                  <div className="rounded-lg border border-slate-300 p-3 text-slate-500">
                    <QrCode className="h-10 w-10" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-slate-900">Jabatan Penilaian dan Pengurusan Harta</div>
                  <div className="mt-3 text-xs uppercase tracking-wide text-slate-500">No Fail</div>
                  <div className="text-base font-bold text-primary">{file.fileNo}</div>
                  <div className="mt-3 text-xs uppercase tracking-wide text-slate-500">Tajuk Fail</div>
                  <div className="text-sm text-slate-800">{file.title}</div>
                  <div className="mt-3 text-xs uppercase tracking-wide text-slate-500">No Rujukan</div>
                  <div className="text-sm text-slate-800">{file.referenceNo || "-"}</div>
                  <div className="mt-3 text-xs uppercase tracking-wide text-slate-500">Kategori</div>
                  <div className="text-sm text-slate-800">{file.category}</div>
                  <div className="mt-3 text-xs uppercase tracking-wide text-slate-500">Lokasi</div>
                  <div className="text-sm text-slate-800">{file.currentLocation}</div>
                </div>
              </div>
            )) : (
              <div className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
                Pilih fail dari senarai di atas untuk melihat pratonton label QR.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
