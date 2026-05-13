import { Archive, ClipboardList, FileClock, FilePlus2, FolderOpenDot, RefreshCcwDot } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/common/StatCard";
import StatusPieChart from "@/components/dashboard/StatusPieChart";
import CategoryBarChart from "@/components/dashboard/CategoryBarChart";
import { isOverdueFile } from "@/lib/utils";

export default function DashboardPage({ fileRecords, loanRequests }) {
  const overdueFiles = fileRecords.filter((item) => item.status === "Lewat Dipulangkan" || isOverdueFile(item));
  const archivedCount = fileRecords.filter((item) => item.status === "Arkib").length;
  const borrowedCount = fileRecords.filter((item) => item.status === "Dipinjam").length;
  const storedCount = fileRecords.filter((item) => item.status === "Dalam Simpanan").length;
  const categoryCounts = Object.entries(fileRecords.reduce((acc, item) => ({ ...acc, [item.category || "Tiada Kategori"]: (acc[item.category || "Tiada Kategori"] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const departmentCounts = Object.entries(fileRecords.reduce((acc, item) => ({ ...acc, [item.department || "Tiada Jabatan"]: (acc[item.department || "Tiada Jabatan"] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const locationCounts = Object.entries(fileRecords.reduce((acc, item) => ({ ...acc, [item.currentLocation || "Tiada Lokasi"]: (acc[item.currentLocation || "Tiada Lokasi"] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const statusCounts = [
    { name: "Disimpan", value: storedCount },
    { name: "Dipinjam", value: borrowedCount },
    { name: "Arkib", value: archivedCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Dashboard"]}
        title="Dashboard Pengurusan Fail"
        description="Paparan ringkas statistik utama pengurusan fail, permohonan, dan taburan fail mengikut kategori, jabatan, serta status."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={FolderOpenDot} title="Jumlah Fail" value={fileRecords.length} description="Keseluruhan rekod fail jabatan" />
        <StatCard icon={Archive} title="Jumlah Fail Arkib" value={archivedCount} description="Rekod fail yang telah diarkibkan" tone="text-slate-600" />
        <StatCard icon={RefreshCcwDot} title="Jumlah Fail Dipinjam" value={borrowedCount} description="Fail yang masih berada di luar simpanan" tone="text-amber-600" />
        <StatCard icon={FilePlus2} title="Jumlah Fail Disimpan" value={storedCount} description="Fail yang berada dalam simpanan semasa" tone="text-blue-600" />
        <StatCard icon={ClipboardList} title="Jumlah Permohonan" value={loanRequests.length} description="Semua permohonan fail yang direkodkan" tone="text-cyan-600" />
        <StatCard icon={FileClock} title="Fail Lewat Dipulangkan" value={overdueFiles.length} description="Tindakan segera diperlukan" tone="text-rose-600" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <CategoryBarChart data={categoryCounts} title="Statistik Fail Mengikut Kategori" />
        <CategoryBarChart data={departmentCounts} title="Statistik Fail Mengikut Jabatan" />
        <CategoryBarChart data={locationCounts} title="Statistik Fail Mengikut Lokasi" />
        <StatusPieChart data={statusCounts} />
      </div>
    </div>
  );
}
