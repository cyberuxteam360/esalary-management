import { useMemo, useState } from "react";
import { Edit3, MapPinned, UserCog } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/layout/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import Timeline from "@/components/common/Timeline";
import DataTable from "@/components/common/DataTable";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import EmptyState from "@/components/common/EmptyState";
import MoveFileDialog from "@/components/forms/MoveFileDialog";
import FileFormDialog from "@/components/forms/FileFormDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { isOverdueFile } from "@/lib/utils";

function InfoRow({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{value || "-"}</div>
    </div>
  );
}

export default function FileMovementPage({
  fileRecords,
  movementHistory,
  receivingRecords,
  returnRecords,
  auditTrail,
  loanRequests,
  onSaveFile,
  onMoveFile,
}) {
  const [search, setSearch] = useState("");
  const [detailFile, setDetailFile] = useState(null);
  const [moveMode, setMoveMode] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const filteredFiles = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return fileRecords;
    return fileRecords.filter((item) =>
      [item.fileNo, item.title, item.referenceNo, item.category, item.department, item.currentOfficer, item.currentLocation]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [fileRecords, search]);

  const relatedMovement = useMemo(
    () => (detailFile ? movementHistory.filter((item) => item.fileNo === detailFile.fileNo && item.activityType !== "Permohonan") : []),
    [detailFile, movementHistory],
  );
  const relatedReceiving = useMemo(
    () => (detailFile ? receivingRecords.filter((item) => item.fileNo === detailFile.fileNo) : []),
    [detailFile, receivingRecords],
  );
  const relatedReturns = useMemo(
    () => (detailFile ? returnRecords.filter((item) => item.fileNo === detailFile.fileNo) : []),
    [detailFile, returnRecords],
  );
  const relatedAudit = useMemo(
    () => (detailFile ? auditTrail.filter((item) => item.fileNo === detailFile.fileNo) : []),
    [auditTrail, detailFile],
  );
  const relatedRequests = useMemo(
    () => (detailFile ? loanRequests.filter((item) => item.fileNo === detailFile.fileNo) : []),
    [detailFile, loanRequests],
  );

  if (!fileRecords.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumbItems={["SAGA MBSJ", "Pergerakan Fail"]}
          title="Pergerakan Fail"
          description="Jejak sejarah lengkap pergerakan fail daripada pendaftaran sehingga pemulangan atau arkib."
        />
        <EmptyState
          icon={MapPinned}
          title="Tiada fail untuk dijejak"
          description="Apabila fail telah didaftarkan, semua sejarah pergerakan, penerimaan, pemulangan dan audit akan dipaparkan di sini. Sejarah permohonan dipaparkan dalam jadual berasingan."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["SAGA MBSJ", "Pergerakan Fail"]}
        title="Pergerakan Fail"
        description="Semak lokasi semasa fail, pegawai semasa, sejarah pergerakan, penerimaan, pemulangan, audit trail, dan jadual sejarah permohonan."
      />

      <SearchFilterBar
        onSearchChange={setSearch}
        filters={[]}
      />

      <DataTable
        columns={[
          {
            key: "fileNo",
            header: "No Fail",
            render: (row) => (
              <div className="space-y-1">
                <div className="font-semibold text-primary">{row.fileNo}</div>
                {row.sourceSystem === "IRMS" && <Badge className="border-cyan-200 bg-cyan-50 text-cyan-700">IRMS</Badge>}
              </div>
            ),
          },
          { key: "title", header: "Tajuk Fail" },
          { key: "referenceNo", header: "No Rujukan" },
          { key: "category", header: "Kategori Fail" },
          { key: "fileType", header: "Jenis Fail" },
          { key: "department", header: "Jabatan" },
          { key: "currentOfficer", header: "Pegawai" },
          { key: "currentLocation", header: "Lokasi" },
          { key: "currentUnit", header: "Jabatan / Unit / Bahagian" },
          { key: "status", header: "Status Fail", render: (row) => <StatusBadge status={isOverdueFile(row) ? "Lewat Dipulangkan" : row.status} hasIssue={row.hasIssue} /> },
          {
            key: "action",
            header: "Tindakan",
            render: (row) => (
              <Button size="sm" onClick={() => setDetailFile(row)}>
                Lihat / Kemaskini
              </Button>
            ),
          },
        ]}
        data={filteredFiles}
      />

      <Sheet open={Boolean(detailFile)}>
        <SheetContent className="max-w-[920px] overflow-y-auto">
          {detailFile && (
            <div className="space-y-6 p-6">
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Maklumat Fail</h2>
                  <p className="mt-1 text-sm text-slate-500">Paparan penuh rekod fail, sejarah pergerakan, penerimaan, pemulangan, audit trail, dan jadual sejarah permohonan.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setEditOpen(true)}>
                    <Edit3 className="h-4 w-4" />
                    Kemaskini
                  </Button>
                  <Button variant="outline" onClick={() => setMoveMode("lokasi")}>
                    <MapPinned className="h-4 w-4" />
                    Tukar Lokasi
                  </Button>
                  <Button variant="outline" onClick={() => setMoveMode("pegawai")}>
                    <UserCog className="h-4 w-4" />
                    Tukar Pegawai
                  </Button>
                  <Button variant="outline" onClick={() => setDetailFile(null)}>Tutup</Button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                <InfoRow label="No Fail" value={detailFile.fileNo} />
                <InfoRow label="Tajuk Fail" value={detailFile.title} />
                <InfoRow label="No Rujukan" value={detailFile.referenceNo} />
                <InfoRow label="Kategori Fail" value={detailFile.category} />
                <InfoRow label="Jenis Fail" value={detailFile.fileType} />
                <InfoRow label="Jabatan" value={detailFile.department} />
                <InfoRow label="Pegawai" value={detailFile.currentOfficer || detailFile.responsibleOfficer} />
                <InfoRow label="Lokasi" value={detailFile.currentLocation} />
                <InfoRow label="Jabatan / Unit / Bahagian" value={detailFile.currentUnit} />
                <InfoRow label="Status Fail" value={detailFile.status} />
                <InfoRow label="Tarikh Daftar" value={detailFile.registeredDate} />
                <InfoRow label="Tarikh Gerakan Akhir" value={detailFile.lastMovementDate} />
              </div>

              <Card>
                <CardHeader><CardTitle>Sejarah Pergerakan</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {relatedMovement.length ? <Timeline items={relatedMovement} /> : <p className="text-sm text-slate-500">Tiada sejarah pergerakan direkodkan.</p>}
                  <DataTable
                    columns={[
                      { key: "dateTime", header: "Tarikh & Masa" },
                      { key: "activityType", header: "Aktiviti" },
                      { key: "fromPerson", header: "Daripada" },
                      { key: "toPerson", header: "Kepada" },
                      { key: "toLocation", header: "Lokasi" },
                      { key: "officer", header: "Pegawai" },
                      { key: "remarks", header: "Catatan" },
                    ]}
                    data={relatedMovement}
                    emptyMessage="Tiada sejarah pergerakan direkodkan."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Sejarah Permohonan</CardTitle></CardHeader>
                <CardContent>
                  <DataTable
                    columns={[
                      { key: "requestNo", header: "No Permohonan" },
                      { key: "requestDate", header: "Tarikh Mohon" },
                      { key: "applicant", header: "Pemohon" },
                      { key: "unit", header: "Jabatan / Unit" },
                      { key: "purpose", header: "Tujuan Permohonan" },
                      { key: "requiredDate", header: "Tarikh Diperlukan" },
                      { key: "expectedReturnDate", header: "Tarikh Jangka Pulang" },
                      { key: "status", header: "Status Permohonan", render: (row) => <StatusBadge status={row.status} /> },
                    ]}
                    data={relatedRequests}
                    emptyMessage="Tiada sejarah permohonan untuk fail ini."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Sejarah Penerimaan</CardTitle></CardHeader>
                <CardContent>
                  <DataTable
                    columns={[
                      { key: "receiveNo", header: "No Terimaan" },
                      { key: "referenceNo", header: "No Rujukan" },
                      { key: "receivedDateTime", header: "Tarikh Terimaan" },
                      { key: "receivedFrom", header: "Daripada" },
                      { key: "receivedBy", header: "Penerima" },
                      { key: "purpose", header: "Tujuan" },
                      { key: "condition", header: "Keadaan Fail" },
                      { key: "status", header: "Status" },
                    ]}
                    data={relatedReceiving}
                    emptyMessage="Tiada rekod penerimaan untuk fail ini."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Sejarah Pemulangan</CardTitle></CardHeader>
                <CardContent>
                  <DataTable
                    columns={[
                      { key: "returnNo", header: "No Pemulangan" },
                      { key: "referenceNo", header: "No Rujukan" },
                      { key: "returnDateTime", header: "Tarikh Pemulangan" },
                      { key: "returnedBy", header: "Daripada" },
                      { key: "receivedBy", header: "Penerima" },
                      { key: "condition", header: "Keadaan Fail" },
                      { key: "status", header: "Status" },
                    ]}
                    data={relatedReturns}
                    emptyMessage="Tiada rekod pemulangan untuk fail ini."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Audit Trail</CardTitle></CardHeader>
                <CardContent>
                  <DataTable
                    columns={[
                      { key: "dateTime", header: "Tarikh & Masa" },
                      { key: "user", header: "Pengguna" },
                      { key: "activity", header: "Aktiviti" },
                      { key: "ipAddress", header: "IP Address" },
                      { key: "remarks", header: "Catatan" },
                    ]}
                    data={relatedAudit}
                    emptyMessage="Tiada audit trail untuk fail ini."
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <FileFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={detailFile}
        mode="edit"
        onSave={(formData, saveType) => {
          onSaveFile?.(formData, saveType, detailFile);
          toast.success("Maklumat fail berjaya dikemaskini.");
          setEditOpen(false);
        }}
      />

      <MoveFileDialog
        open={Boolean(moveMode)}
        onClose={() => setMoveMode(null)}
        file={detailFile}
        mode={moveMode || "lokasi"}
        onConfirm={(formData) => {
          onMoveFile?.(detailFile, moveMode, formData);
          toast.success(moveMode === "lokasi" ? "Lokasi fail berjaya dikemaskini." : "Pegawai fail berjaya dikemaskini.");
          setMoveMode(null);
        }}
      />
    </div>
  );
}
