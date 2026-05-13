import SearchFilterBar from "@/components/common/SearchFilterBar";
import { categories, locations, officers, units } from "@/data/dummyData";

export default function ReportFilter({ actions }) {
  return (
    <SearchFilterBar
      title="Penapis Laporan"
      actions={actions}
      filters={[
        { type: "input", label: "Tarikh Dari", inputType: "date" },
        { type: "input", label: "Tarikh Hingga", inputType: "date" },
        { type: "select", label: "Status", options: ["Aktif", "Dalam Simpanan", "Dipinjam", "Lewat Dipulangkan", "Arkib"] },
        { type: "select", label: "Kategori", options: categories },
        { type: "select", label: "Lokasi", options: locations },
        { type: "select", label: "Jabatan / Unit", options: units },
        { type: "select", label: "Pegawai", options: officers },
        { type: "select", label: "Sumber Data", options: ["Manual", "IRMS"] },
      ]}
    />
  );
}
