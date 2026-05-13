import { Archive, ArrowRightLeft, CheckCircle2, FolderSync, PackageCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";

const iconMap = {
  "Fail Didaftarkan": FolderSync,
  "Daftar Fail": FolderSync,
  Simpan: PackageCheck,
  "Fail Diserahkan / Diterima": CheckCircle2,
  Terima: CheckCircle2,
  Pinjam: ArrowRightLeft,
  "Pindah Lokasi": ArrowRightLeft,
  "Tukar Pegawai": ArrowRightLeft,
  "Kemaskini Maklumat": CheckCircle2,
  Semakan: CheckCircle2,
  "Fail Dipulangkan": Archive,
  Pulang: Archive,
};

export default function Timeline({ items }) {
  return (
    <div className="space-y-5">
      {items.map((item, index) => {
        const Icon = iconMap[item.activityType] || FolderSync;
        const isLast = index === items.length - 1;
        return (
          <div key={item.id || index} className="relative flex gap-4 pl-4">
            {!isLast && <div className="absolute left-[1.05rem] top-10 h-full w-px bg-slate-200" />}
            <div className="relative z-10 rounded-full bg-primary p-2 text-white">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 rounded-2xl border border-border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">{item.dateTime}</p>
                  <h4 className="font-semibold text-slate-900">{item.activityType}</h4>
                </div>
                <StatusBadge status={item.condition === "Perlu Semakan" ? "Perlu Semakan" : "Diterima"} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {item.fromPerson} kepada {item.toPerson} di {item.toLocation}
              </p>
              <p className="mt-1 text-sm text-slate-500">{item.remarks}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
