import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Camera, CheckCircle2, ChevronDown, ChevronRight, ClipboardList, FolderArchive, Info, MapPinned, Plus, QrCode, RotateCcw, UserCog } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const primaryModes = ["Permohonan", "Serahan / Penerimaan", "Pemulangan"];
const secondaryModes = ["Tukar Lokasi", "Arkib", "Tukar Pegawai Bertanggungjawab"];

function InfoRow({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{value || "-"}</div>
    </div>
  );
}

function GuideCard({ title, description }) {
  return (
    <div className="rounded-xl border border-white/70 bg-white px-4 py-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export default function QrScanPage({ fileRecords, onQrOperation }) {
  const [manualFileNo, setManualFileNo] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [mode, setMode] = useState(primaryModes[0]);
  const [targetLocation, setTargetLocation] = useState("");
  const [targetOfficer, setTargetOfficer] = useState("");
  const [batchList, setBatchList] = useState([]);
  const [guideOpen, setGuideOpen] = useState(false);

  const matchedFile = useMemo(
    () => fileRecords.find((item) => item.fileNo?.toLowerCase() === manualFileNo.trim().toLowerCase()),
    [fileRecords, manualFileNo],
  );

  if (!fileRecords.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "QR Pintar", "Scan QR"]}
          title="Scan QR"
          description="Imbas QR untuk kenal pasti fail secara automatik tanpa key-in semula maklumat fail ke dalam sistem."
        />
        <EmptyState icon={QrCode} title="Tiada fail untuk diimbas" description="Daftar fail dahulu sebelum menggunakan aliran QR Pintar." />
      </div>
    );
  }

  const addToBatch = () => {
    const file = matchedFile || selectedFile;
    if (!file) {
      toast.error("Sila cari dan pilih fail terlebih dahulu.");
      return;
    }
    if (batchList.some((item) => item.fileNo === file.fileNo)) {
      toast.info("Fail ini sudah ada dalam senarai batch.");
      return;
    }
    setSelectedFile(file);
    setBatchList((current) => [file, ...current]);
    toast.success(`Fail ${file.fileNo} ditambah ke senarai scan.`);
  };

  const confirmBatch = (files) => {
    if (!files.length) {
      toast.error("Tiada fail dalam senarai scan.");
      return;
    }
    if (mode === "Tukar Lokasi" && !targetLocation.trim()) {
      toast.error("Sila masukkan lokasi baharu.");
      return;
    }
    if (mode === "Tukar Pegawai Bertanggungjawab" && !targetOfficer.trim()) {
      toast.error("Sila masukkan nama pegawai baharu.");
      return;
    }
    onQrOperation?.({ mode, files, targetLocation, targetOfficer });
    toast.success(`Operasi ${mode} berjaya direkodkan untuk ${files.length} fail.`);
    setBatchList([]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "QR Pintar", "Scan QR"]}
        title="Scan QR"
        description="Modul ini memudahkan proses automasi rekod fail. Apabila QR diimbas, sistem kenal pasti fail secara automatik supaya pengguna tidak perlu key-in semula maklumat fail."
      />

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <button type="button" className="flex w-full items-center justify-between text-left" onClick={() => setGuideOpen((current) => !current)}>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Info className="h-5 w-5" />
              Panduan Guna Scan QR
            </CardTitle>
            {guideOpen ? <ChevronDown className="h-5 w-5 text-primary" /> : <ChevronRight className="h-5 w-5 text-primary" />}
          </button>
        </CardHeader>
        {guideOpen && (
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <GuideCard
              title="1. Imbas untuk kenal pasti fail"
              description="Dalam aliran sebenar, pengguna hanya imbas QR pada fail fizikal dan sistem akan baca identiti fail secara automatik."
            />
            <GuideCard
              title="2. Proses utama dahulu"
              description="Menu QR ini fokus kepada `Permohonan`, `Serahan / Penerimaan`, dan `Pemulangan` sebagai proses utama operasi harian."
            />
            <GuideCard
              title="3. Proses bukan utama"
              description="Tindakan seperti `Tukar Lokasi`, `Arkib`, dan `Tukar Pegawai Bertanggungjawab` disediakan sebagai proses sokongan apabila diperlukan."
            />
            <GuideCard
              title="4. Batch untuk urus banyak fail"
              description="Tambah beberapa fail ke senarai batch dan sahkan semua sekali gus untuk operasi harian yang lebih cepat."
            />
          </CardContent>
        )}
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Tujuan Menu Ini</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>Menu `Scan QR` sesuai untuk proses automasi operasi fail supaya pengguna tidak perlu isi semula maklumat yang sama ke dalam sistem.</p>
            <p>Selepas QR dibaca, rekod fail boleh terus digunakan untuk proses utama seperti permohonan, serahan / penerimaan, dan pemulangan.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perlu Cetak QR atau Tidak?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <p>`Disyorkan` cetak QR untuk fail fizikal yang kerap bergerak antara pegawai, kaunter, bilik fail atau stor.</p>
            <p>`Tidak wajib` jika jabatan masih mahu guna carian manual melalui `No Fail`, tetapi proses automasi akan kurang optimum.</p>
            <p>Jika matlamat utama ialah kurangkan key-in manual, cetak dan tampal label QR pada fail fizikal ialah pilihan paling praktikal.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Scanner Mockup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex h-72 items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-slate-50">
                <div className="space-y-3 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Camera className="h-8 w-8" />
                  </div>
                  <div className="font-semibold text-slate-800">Paparan Kamera Imbasan QR</div>
                  <p className="text-sm text-slate-500">Mockup kamera untuk demonstrasi. Dalam operasi sebenar, QR pada fail akan terus mengenal pasti rekod fail secara automatik.</p>
                </div>
              </div>
            <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
              <Input value={manualFileNo} onChange={(event) => setManualFileNo(event.target.value)} placeholder="Masukkan No Fail sebagai fallback jika tiada scan kamera" />
              <Button
                variant="outline"
                onClick={() => {
                  if (!matchedFile) {
                    toast.error("No fail tidak dijumpai.");
                    return;
                  }
                  setSelectedFile(matchedFile);
                  toast.success(`Fail ${matchedFile.fileNo} berjaya dikenal pasti.`);
                }}
              >
                Semak
              </Button>
              <Button onClick={addToBatch}>
                <Plus className="h-4 w-4" />
                Tambah Batch
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Fail Dipilih</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <InfoRow label="No Fail" value={selectedFile?.fileNo || matchedFile?.fileNo} />
              <InfoRow label="Tajuk Fail" value={selectedFile?.title || matchedFile?.title} />
              <InfoRow label="No Rujukan" value={selectedFile?.referenceNo || matchedFile?.referenceNo} />
              <InfoRow label="Status Semasa" value={selectedFile?.status || matchedFile?.status} />
              <InfoRow label="Lokasi Semasa" value={selectedFile?.currentLocation || matchedFile?.currentLocation} />
              <InfoRow label="Pegawai Semasa" value={selectedFile?.currentOfficer || matchedFile?.currentOfficer || matchedFile?.responsibleOfficer} />
              <InfoRow label="Last Movement" value={selectedFile?.lastMovementDate || matchedFile?.lastMovementDate} />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Select value={mode} onChange={(event) => setMode(event.target.value)}>
                <optgroup label="Proses Utama">
                  {primaryModes.map((item) => <option key={item}>{item}</option>)}
                </optgroup>
                <optgroup label="Proses Bukan Utama">
                  {secondaryModes.map((item) => <option key={item}>{item}</option>)}
                </optgroup>
              </Select>
              <Input
                value={targetLocation}
                onChange={(event) => setTargetLocation(event.target.value)}
                placeholder={mode === "Tukar Lokasi" ? "Masukkan lokasi baharu" : mode === "Arkib" ? "Tidak perlu diisi untuk arkib" : "Medan tambahan jika perlu"}
                disabled={mode !== "Tukar Lokasi"}
              />
            </div>
            {mode === "Tukar Pegawai Bertanggungjawab" && (
              <Input
                value={targetOfficer}
                onChange={(event) => setTargetOfficer(event.target.value)}
                placeholder="Masukkan nama pegawai bertanggungjawab baharu"
              />
            )}

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <Button className="h-14" onClick={() => confirmBatch(selectedFile ? [selectedFile] : matchedFile ? [matchedFile] : [])}>
                <CheckCircle2 className="h-5 w-5" />
                Sahkan Operasi
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Permohonan")}>
                <ClipboardList className="h-5 w-5" />
                Permohonan
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Serahan / Penerimaan")}>
                <CheckCircle2 className="h-5 w-5" />
                Serahan / Penerimaan
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Pemulangan")}>
                <RotateCcw className="h-5 w-5" />
                Pemulangan
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Tukar Lokasi")}>
                <MapPinned className="h-5 w-5" />
                Tukar Lokasi
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Arkib")}>
                <FolderArchive className="h-5 w-5" />
                Arkib
              </Button>
              <Button className="h-14" variant="outline" onClick={() => setMode("Tukar Pegawai Bertanggungjawab")}>
                <UserCog className="h-5 w-5" />
                Tukar Pegawai
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Senarai Batch Scan</CardTitle>
          <Button onClick={() => confirmBatch(batchList)} disabled={!batchList.length}>Sahkan Semua</Button>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "fileNo", header: "No Fail" },
              { key: "title", header: "Tajuk Fail" },
              { key: "referenceNo", header: "No Rujukan" },
              { key: "currentLocation", header: "Lokasi" },
              { key: "currentOfficer", header: "Pegawai" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
              {
                key: "action",
                header: "Tindakan",
                render: (row) => (
                  <Button size="sm" variant="outline" onClick={() => setBatchList((current) => current.filter((item) => item.fileNo !== row.fileNo))}>
                    Buang
                  </Button>
                ),
              },
            ]}
            data={batchList}
            emptyMessage="Belum ada fail dalam senarai batch scan."
          />
        </CardContent>
      </Card>
    </div>
  );
}
