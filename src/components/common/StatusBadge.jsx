import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles = {
  Draft: "border-slate-300 bg-slate-100 text-slate-700",
  DRAF: "border-slate-300 bg-slate-100 text-slate-700",
  "JANA KE PENGESAHAN": "border-amber-200 bg-amber-50 text-amber-700",
  SAH: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DITOLAK: "border-rose-200 bg-rose-50 text-rose-700",
  Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Dalam Simpanan": "border-blue-200 bg-blue-50 text-blue-700",
  Diterima: "border-cyan-200 bg-cyan-50 text-cyan-700",
  Dipinjam: "border-amber-200 bg-amber-50 text-amber-700",
  "Dalam Semakan": "border-violet-200 bg-violet-50 text-violet-700",
  Dipulangkan: "border-sky-200 bg-sky-50 text-sky-700",
  "Lewat Dipulangkan": "border-rose-200 bg-rose-50 text-rose-700",
  Arkib: "border-slate-300 bg-slate-100 text-slate-600",
  "Hilang / Perlu Semakan": "border-yellow-300 bg-yellow-50 text-yellow-700",
  "Perlu Semakan": "border-yellow-300 bg-yellow-50 text-yellow-700",
  "Berjaya Import": "border-emerald-200 bg-emerald-50 text-emerald-700",
  Duplikasi: "border-amber-200 bg-amber-50 text-amber-700",
  "Data Tidak Lengkap": "border-rose-200 bg-rose-50 text-rose-700",
  "Lokasi Tidak Sah": "border-rose-200 bg-rose-50 text-rose-700",
  "Sedia Import": "border-blue-200 bg-blue-50 text-blue-700",
  "Menunggu Kelulusan": "border-amber-200 bg-amber-50 text-amber-700",
  Diluluskan: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Tolak: "border-rose-200 bg-rose-50 text-rose-700",
  "Sedia Untuk Serahan": "border-blue-200 bg-blue-50 text-blue-700",
  Ditolak: "border-rose-200 bg-rose-50 text-rose-700",
  Selesai: "border-slate-300 bg-slate-100 text-slate-700",
  "Tidak Aktif": "border-slate-300 bg-slate-100 text-slate-600",
  Bersara: "border-slate-300 bg-slate-100 text-slate-700",
  "Tamat Kontrak": "border-amber-200 bg-amber-50 text-amber-700",
  Balanced: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Not Balanced": "border-rose-200 bg-rose-50 text-rose-700",
  Generated: "border-blue-200 bg-blue-50 text-blue-700",
  Verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Pending Verification": "border-amber-200 bg-amber-50 text-amber-700",
  Completed: "border-slate-300 bg-slate-100 text-slate-700",
  Cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  Rejected: "border-rose-200 bg-rose-50 text-rose-700",
  Paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
  Ready: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Not Ready": "border-amber-200 bg-amber-50 text-amber-700",
};

export default function StatusBadge({ status, hasIssue = false }) {
  return (
    <div className="flex items-center gap-2">
      <Badge className={cn(styles[status] || "border-slate-300 bg-slate-100 text-slate-700")}>{status}</Badge>
      {hasIssue && (
        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
          <AlertTriangle className="h-3.5 w-3.5" />
          Perlu Semakan
        </span>
      )}
    </div>
  );
}
