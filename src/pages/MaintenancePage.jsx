import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Settings2, Trash2 } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import MaintenanceDialog from "@/components/forms/MaintenanceDialog";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const maintenanceConfigs = {
  "kategori-fail": {
    key: "kategori-fail",
    label: "Kategori Fail",
    description: "Urus senarai kategori fail yang digunakan dalam pendaftaran dan semakan fail jabatan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Kategori Fail"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "nama", label: "Nama Kategori" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "nama", header: "Nama Kategori" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "KF-05", nama: "Kategori Baharu", keterangan: "Kategori simulasi baharu.", status: "Aktif" },
  },
  jabatan: {
    key: "jabatan",
    label: "Jabatan",
    description: "Senarai jabatan yang menggunakan fail untuk operasi, semakan dan pemantauan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Jabatan"],
    fields: [
      { name: "kod", label: "Kod Jabatan" },
      { name: "nama", label: "Nama Jabatan" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod Jabatan" },
      { key: "nama", header: "Nama Jabatan" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "JBT-03", nama: "Jabatan Baharu", keterangan: "Jabatan simulasi untuk pengurusan fail.", status: "Aktif" },
  },
  lokasi: {
    key: "lokasi",
    label: "Lokasi",
    description: "Senarai lokasi simpanan atau rujukan fail di premis jabatan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Lokasi"],
    fields: [
      { name: "kod", label: "Kod Lokasi" },
      { name: "nama", label: "Nama Lokasi" },
      { name: "aras", label: "Aras / Zon" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod Lokasi" },
      { key: "nama", header: "Nama Lokasi" },
      { key: "aras", header: "Aras / Zon" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "LK-03", nama: "Bilik C", aras: "Aras 2", status: "Aktif" },
  },
  "pegawai-bertanggungjawab": {
    key: "pegawai-bertanggungjawab",
    label: "Pegawai Bertanggungjawab",
    description: "Senarai pegawai yang memegang tanggungjawab ke atas simpanan dan pergerakan fail.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Pegawai Bertanggungjawab"],
    fields: [
      { name: "nama", label: "Nama Pegawai" },
      { name: "jawatan", label: "Jawatan" },
      { name: "jabatan", label: "Jabatan / Unit" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "nama", header: "Nama Pegawai" },
      { key: "jawatan", header: "Jawatan" },
      { key: "jabatan", header: "Jabatan / Unit" },
      { key: "status", header: "Status" },
    ],
    initialValues: { nama: "Pn. Nurul Huda", jawatan: "Pegawai Penilaian", jabatan: "Jabatan JPPH", status: "Aktif" },
  },
  "lokasi-simpanan": {
    key: "lokasi-simpanan",
    label: "Lokasi Simpanan",
    description: "Tetapkan lokasi fizikal simpanan fail seperti bilik fail, kabinet, rak dan stor arkib.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Lokasi Simpanan"],
    fields: [
      { name: "kod", label: "Kod Lokasi" },
      { name: "nama", label: "Nama Lokasi" },
      { name: "kabinet", label: "Kabinet" },
      { name: "rak", label: "Rak / Kotak" },
      { name: "kapasiti", label: "Kapasiti" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod Lokasi" },
      { key: "nama", header: "Nama Lokasi" },
      { key: "kabinet", header: "Kabinet" },
      { key: "rak", header: "Rak" },
      { key: "kapasiti", header: "Kapasiti" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "L-03", nama: "Kabinet C / Rak 4", kabinet: "Kabinet C", rak: "Rak 4", kapasiti: "80 fail", status: "Aktif" },
  },
  "pegawai-pengguna": {
    key: "pegawai-pengguna",
    label: "Pegawai / Pengguna",
    description: "Selenggara pegawai, penyelia dan pengguna operasi yang menggunakan modul pengurusan fail.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Pegawai / Pengguna"],
    fields: [
      { name: "nama", label: "Nama" },
      { name: "jawatan", label: "Jawatan" },
      { name: "jabatan", label: "Jabatan / Unit" },
      { name: "peranan", label: "Peranan", type: "select", options: ["Pegawai Jabatan", "Pentadbir Sistem", "Penyelia", "Pengguna Kaunter"] },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "nama", header: "Nama" },
      { key: "jawatan", header: "Jawatan" },
      { key: "jabatan", header: "Jabatan / Unit" },
      { key: "peranan", header: "Peranan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { nama: "Pn. Aina Sofea", jawatan: "Pembantu Tadbir", jabatan: "Kaunter Hasil", peranan: "Pengguna Kaunter", status: "Aktif" },
  },
  "jenis-fail": {
    key: "jenis-fail",
    label: "Jenis Fail",
    description: "Tentukan jenis fail yang digunakan oleh jabatan bagi tujuan fizikal, digital atau arkib.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Jenis Fail"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "jenis", label: "Jenis Fail" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "jenis", header: "Jenis Fail" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "JF-03", jenis: "Akaun Tender", keterangan: "Jenis fail simulasi untuk urusan tender.", status: "Aktif" },
  },
  "tujuan-penerimaan": {
    key: "tujuan-penerimaan",
    label: "Tujuan Penerimaan",
    description: "Senarai tujuan rasmi apabila fail diterima untuk tindakan dalaman jabatan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Tujuan Penerimaan"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "tujuan", label: "Tujuan Penerimaan" },
      { name: "perluTarikhPulang", label: "Perlu Tarikh Pulang", type: "select", options: ["Ya", "Tidak"] },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "tujuan", header: "Tujuan Penerimaan" },
      { key: "perluTarikhPulang", header: "Perlu Tarikh Pulang" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "TP-07", tujuan: "Rujukan Kaunter", perluTarikhPulang: "Ya", status: "Aktif" },
  },
  "keadaan-penerimaan": {
    key: "keadaan-penerimaan",
    label: "Keadaan Penerimaan",
    description: "Keadaan fail semasa diterima daripada pegawai atau lokasi lain.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Keadaan Penerimaan"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "nama", label: "Keadaan Penerimaan" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "nama", header: "Keadaan Penerimaan" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "KP-04", nama: "Rosak", keterangan: "Fail diterima dengan kerosakan fizikal atau dokumen tidak teratur.", status: "Aktif" },
  },
  "keadaan-pemulangan": {
    key: "keadaan-pemulangan",
    label: "Keadaan Pemulangan",
    description: "Keadaan fail semasa dikembalikan ke lokasi simpanan atau pegawai asal.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Keadaan Pemulangan"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "nama", label: "Keadaan Pemulangan" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "nama", header: "Keadaan Pemulangan" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "KR-04", nama: "Perlu Tindakan", keterangan: "Fail dipulangkan tetapi perlu tindakan susulan.", status: "Aktif" },
  },
  "senarai-semak": {
    key: "senarai-semak",
    label: "Senarai Semak",
    description: "Senarai semak yang digunakan semasa proses penerimaan dan pemulangan fail.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Senarai Semak"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "nama", label: "Item Senarai Semak" },
      { name: "jenis", label: "Jenis", type: "select", options: ["Penerimaan", "Pemulangan", "Kedua-duanya"] },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "nama", header: "Item Senarai Semak" },
      { key: "jenis", header: "Jenis" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "SS-04", nama: "Dokumen lengkap", jenis: "Kedua-duanya", status: "Aktif" },
  },
  "status-fail": {
    key: "status-fail",
    label: "Status Fail",
    description: "Senarai status operasi fail untuk rujukan flow sistem pengurusan fail jabatan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Status Fail"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "nama", label: "Status Fail" },
      { name: "keterangan", label: "Keterangan", type: "textarea", className: "md:col-span-2" },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "nama", header: "Status Fail" },
      { key: "keterangan", header: "Keterangan" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "SF-07", nama: "Semakan", keterangan: "Status tambahan untuk semakan dalaman jabatan.", status: "Aktif" },
  },
  "tujuan-pergerakan": {
    key: "tujuan-pergerakan",
    label: "Tujuan Pergerakan",
    description: "Urus tujuan rasmi apabila fail diterima, dipinjam, dipindah atau dipulangkan.",
    breadcrumb: ["SAGA MBSJ", "Penyelenggaraan", "Tujuan Pergerakan"],
    fields: [
      { name: "kod", label: "Kod" },
      { name: "tujuan", label: "Tujuan" },
      { name: "perluTarikhPulang", label: "Perlu Tarikh Pulang", type: "select", options: ["Ya", "Tidak"] },
      { name: "status", label: "Status", type: "select", options: ["Aktif", "Tidak Aktif"] },
    ],
    columns: [
      { key: "kod", header: "Kod" },
      { key: "tujuan", header: "Tujuan" },
      { key: "perluTarikhPulang", header: "Perlu Tarikh Pulang" },
      { key: "status", header: "Status" },
    ],
    initialValues: { kod: "TP-03", tujuan: "Lawatan Tapak", perluTarikhPulang: "Ya", status: "Aktif" },
  },
};

const initialMaintenanceData = {
  "kategori-fail": [
    { id: 1, kod: "KF-01", nama: "Cukai", keterangan: "Fail berkaitan urusan cukai.", status: "Aktif" },
    { id: 2, kod: "KF-02", nama: "Sewa", keterangan: "Fail berkaitan akaun dan urusan sewa.", status: "Aktif" },
    { id: 3, kod: "KF-03", nama: "Tender", keterangan: "Fail berkaitan urusan tender jabatan.", status: "Aktif" },
    { id: 4, kod: "KF-04", nama: "Sebutharga", keterangan: "Fail berkaitan urusan sebutharga.", status: "Aktif" },
  ],
  jabatan: [
    { id: 1, kod: "JBT-01", nama: "Jabatan Kewangan", keterangan: "Jabatan yang mengurus kutipan, cukai dan hasil.", status: "Aktif" },
    { id: 2, kod: "JBT-02", nama: "Jabatan JPPH", keterangan: "Jabatan Penilaian dan Pengurusan Harta.", status: "Aktif" },
  ],
  lokasi: [
    { id: 1, kod: "LK-01", nama: "Bilik A", aras: "Aras 1", status: "Aktif" },
    { id: 2, kod: "LK-02", nama: "Bilik B", aras: "Aras 1", status: "Aktif" },
  ],
  "pegawai-bertanggungjawab": [
    { id: 1, nama: "Pn. Nurul Huda", jawatan: "Pegawai Penilaian", jabatan: "Jabatan JPPH", status: "Aktif" },
    { id: 2, nama: "En. Ahmad Faizal", jawatan: "Pegawai Kewangan", jabatan: "Jabatan Kewangan", status: "Aktif" },
  ],
  "lokasi-simpanan": [
    { id: 1, kod: "L-01", nama: "Bilik A, Aras 1", kabinet: "Kabinet A", rak: "Rak 1", kapasiti: "120 fail", status: "Aktif" },
    { id: 2, kod: "L-02", nama: "Bilik B, Aras 1", kabinet: "Kabinet B", rak: "Rak 2", kapasiti: "90 fail", status: "Aktif" },
  ],
  "pegawai-pengguna": [
    { id: 1, nama: "Pn. Nurul Huda", jawatan: "Pegawai Penilaian", jabatan: "Unit Penilaian", peranan: "Pegawai Jabatan", status: "Aktif" },
    { id: 2, nama: "En. Ahmad Faizal", jawatan: "Pegawai Kanan", jabatan: "Unit Penilaian", peranan: "Penyelia", status: "Aktif" },
  ],
  "jenis-fail": [
    { id: 1, kod: "JF-01", jenis: "Akaun Cukai", keterangan: "Fail jenis akaun cukai.", status: "Aktif" },
    { id: 2, kod: "JF-02", jenis: "Akaun Sewa", keterangan: "Fail jenis akaun sewa.", status: "Aktif" },
  ],
  "tujuan-penerimaan": [
    { id: 1, kod: "TP-01", tujuan: "Semakan", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 2, kod: "TP-02", tujuan: "Penilaian", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 3, kod: "TP-03", tujuan: "Audit", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 4, kod: "TP-04", tujuan: "Kemaskini Maklumat", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 5, kod: "TP-05", tujuan: "Mesyuarat", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 6, kod: "TP-06", tujuan: "Arkib", perluTarikhPulang: "Tidak", status: "Aktif" },
  ],
  "keadaan-penerimaan": [
    { id: 1, kod: "KP-01", nama: "Lengkap", keterangan: "Fail diterima dalam keadaan lengkap.", status: "Aktif" },
    { id: 2, kod: "KP-02", nama: "Tidak Lengkap", keterangan: "Ada dokumen atau lampiran yang tiada.", status: "Aktif" },
    { id: 3, kod: "KP-03", nama: "Perlu Semakan", keterangan: "Fail perlu disemak lanjut semasa terimaan.", status: "Aktif" },
  ],
  "keadaan-pemulangan": [
    { id: 1, kod: "KR-01", nama: "Lengkap", keterangan: "Fail dipulangkan dalam keadaan lengkap.", status: "Aktif" },
    { id: 2, kod: "KR-02", nama: "Tidak Lengkap", keterangan: "Ada dokumen yang masih belum lengkap.", status: "Aktif" },
    { id: 3, kod: "KR-03", nama: "Perlu Tindakan", keterangan: "Pemulangan memerlukan tindakan susulan.", status: "Aktif" },
  ],
  "senarai-semak": [
    { id: 1, kod: "SS-01", nama: "Fail fizikal diterima", jenis: "Penerimaan", status: "Aktif" },
    { id: 2, kod: "SS-02", nama: "Dokumen lengkap", jenis: "Kedua-duanya", status: "Aktif" },
    { id: 3, kod: "SS-03", nama: "Lokasi simpanan disahkan", jenis: "Pemulangan", status: "Aktif" },
  ],
  "status-fail": [
    { id: 1, kod: "SF-01", nama: "Daftar", keterangan: "Fail baru didaftarkan.", status: "Aktif" },
    { id: 2, kod: "SF-02", nama: "Terima", keterangan: "Fail telah diterima oleh pegawai / unit.", status: "Aktif" },
    { id: 3, kod: "SF-03", nama: "Pulang", keterangan: "Fail telah dipulangkan semula.", status: "Aktif" },
    { id: 4, kod: "SF-04", nama: "Tukar Lokasi", keterangan: "Fail telah dipindahkan ke lokasi lain.", status: "Aktif" },
    { id: 5, kod: "SF-05", nama: "Tukar Pegawai", keterangan: "Pegawai pemegang fail telah ditukar.", status: "Aktif" },
    { id: 6, kod: "SF-06", nama: "Arkib", keterangan: "Fail telah diarkibkan.", status: "Aktif" },
  ],
  "tujuan-pergerakan": [
    { id: 1, kod: "TP-01", tujuan: "Semakan", perluTarikhPulang: "Ya", status: "Aktif" },
    { id: 2, kod: "TP-02", tujuan: "Audit", perluTarikhPulang: "Ya", status: "Aktif" },
  ],
};

const STORAGE_KEY = "saga-mbsj-maintenance-data-v2";

function loadMaintenanceData() {
  if (typeof window === "undefined") return initialMaintenanceData;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialMaintenanceData;
    return { ...initialMaintenanceData, ...JSON.parse(raw) };
  } catch {
    return initialMaintenanceData;
  }
}

export default function MaintenancePage({ sectionKey = "kategori-fail" }) {
  const config = maintenanceConfigs[sectionKey] || maintenanceConfigs["kategori-fail"];
  const [recordsBySection, setRecordsBySection] = useState(loadMaintenanceData);
  const [search, setSearch] = useState("");
  const [dialogState, setDialogState] = useState({ open: false, mode: "add", record: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recordsBySection));
    }
  }, [recordsBySection]);

  const records = recordsBySection[config.key] || [];
  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return records;
    return records.filter((record) => Object.values(record).join(" ").toLowerCase().includes(keyword));
  }, [records, search]);

  const openAddDialog = () => {
    setDialogState({ open: true, mode: "add", record: null });
  };

  const openEditDialog = (record) => {
    setDialogState({ open: true, mode: "edit", record });
  };

  const handleSave = (formData) => {
    setRecordsBySection((current) => {
      const currentRows = current[config.key] || [];
      if (dialogState.mode === "edit" && dialogState.record) {
        return {
          ...current,
          [config.key]: currentRows.map((row) => (row.id === dialogState.record.id ? { ...row, ...formData } : row)),
        };
      }

      return {
        ...current,
        [config.key]: [{ id: Date.now(), ...formData }, ...currentRows],
      };
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setRecordsBySection((current) => ({
      ...current,
      [config.key]: (current[config.key] || []).filter((row) => row.id !== deleteTarget.id),
    }));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={config.breadcrumb}
        title={config.label}
        description={config.description}
        actionLabel="Tambah Rekod"
        actionIcon={Plus}
        onAction={openAddDialog}
      />

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
              placeholder={`Cari ${config.label.toLowerCase()}...`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="border-primary/20 bg-primary/10 text-primary">{records.length} rekod simulasi</Badge>
            <Button variant="outline" onClick={() => setSearch("")}>
              Set Semula Carian
            </Button>
          </div>
        </CardContent>
      </Card>

      {filteredRecords.length ? (
        <DataTable
          columns={[
            ...config.columns.map((column) => ({
              ...column,
              render:
                column.key === "status"
                  ? (row) => (
                      <Badge
                        className={
                          row.status === "Aktif"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }
                      >
                        {row.status}
                      </Badge>
                    )
                  : undefined,
            })),
            {
              key: "tindakan",
              header: "Tindakan",
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(row)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    Kemaskini
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(row)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
          data={filteredRecords}
        />
      ) : (
        <EmptyState
          icon={Settings2}
          title={`Tiada rekod ${config.label.toLowerCase()}`}
          description="Cipta rekod simulasi baharu atau ubah kata carian untuk melihat semula data."
          actionLabel="Tambah Rekod"
          onAction={openAddDialog}
        />
      )}

      <MaintenanceDialog
        open={dialogState.open}
        onClose={() => setDialogState({ open: false, mode: "add", record: null })}
        title={dialogState.mode === "edit" ? `Kemaskini ${config.label}` : `Tambah ${config.label}`}
        description={`Semua perubahan pada ${config.label.toLowerCase()} akan dipaparkan terus pada jadual simulasi.`}
        fields={config.fields}
        initialValues={dialogState.record || config.initialValues}
        mode={dialogState.mode}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Padam Rekod"
        description={`Adakah anda pasti untuk memadam rekod ${deleteTarget?.kod || deleteTarget?.nama || deleteTarget?.tujuan || deleteTarget?.jenis}?`}
        confirmLabel="Padam"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
