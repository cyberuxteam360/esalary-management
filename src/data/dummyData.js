export const categories = [
  "Fail Cukai Taksiran",
  "Fail Penilaian Harta",
  "Fail Pindah Milik",
  "Fail Bantahan Penilaian",
  "Fail Sewaan / Lesen",
  "Fail Tanah / Lot",
  "Fail Arkib",
];

export const fileTypes = ["Fail Fizikal", "Fail Digital", "Fail Fizikal & Digital", "Fail Arkib"];

export const departments = ["Jabatan Kewangan", "Jabatan JPPH"];

export const units = ["Jabatan Kewangan", "Jabatan JPPH", "Unit Penilaian", "Kaunter Hasil", "Unit Pengurusan Harta"];

export const locations = [
  "Bilik Fail Aras 2",
  "Kabinet A / Rak 1",
  "Kabinet A / Rak 2",
  "Kabinet B / Rak 3",
  "Stor Arkib",
  "Unit Penilaian",
  "Kaunter Hasil",
  "Unit Pengurusan Harta",
];

export const officers = [
  "En. Ahmad Faizal",
  "Pn. Nurul Huda",
  "En. Hafiz Rahman",
  "Pn. Siti Aisyah",
  "En. Zulkifli Osman",
  "Pn. Farah Nabila",
  "En. Mohd Azlan",
];

export const movementPurposes = ["Semakan", "Penilaian", "Audit", "Kemaskini Maklumat", "Rujukan Kaunter", "Mesyuarat", "Arkib"];

export const receivingConditions = ["Lengkap", "Tidak Lengkap", "Rosak", "Perlu Semakan"];

export const returnConditions = ["Lengkap", "Tidak Lengkap", "Rosak", "Perlu Tindakan"];

export const checklistItems = ["Fail fizikal diterima", "Dokumen lengkap", "Lokasi simpanan disahkan"];

export const fileStatuses = ["Draft", "Daftar", "Aktif", "Dalam Simpanan", "Diterima", "Dipinjam", "Dalam Semakan", "Dipulangkan", "Perlu Semakan", "Arkib"];

export const fileRecords = [];
export const movementHistory = [];
export const receivingRecords = [];
export const returnRecords = [];
export const migrationRecords = [];
export const auditTrail = [];

export const loanRequests = [
  {
    id: 1,
    requestNo: "PMH-2026-0001",
    fileNo: "TEST",
    referenceNo: "TEST/01",
    title: "TEST",
    applicant: "Pn. Nurul Huda",
    unit: "Jabatan JPPH",
    purpose: "Semakan",
    requiredDate: "2026-04-28",
    expectedReturnDate: "2026-05-02",
    requestDate: "2026-04-27",
    status: "Selesai",
    notes: "Permohonan contoh untuk semakan pengesahan.",
  },
];
