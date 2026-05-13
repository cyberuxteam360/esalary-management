import { Download, Eye, Filter, Plus, Search } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/utils/payrollUtils";

const mockRows = {
  default: [
    { id: 1, code: "PAY-001", name: "Rekod Payroll Mock 1", category: "Standard", amount: 12500.45, status: "Draft" },
    { id: 2, code: "PAY-002", name: "Rekod Payroll Mock 2", category: "Standard", amount: 22890.0, status: "Pending Verification" },
    { id: 3, code: "PAY-003", name: "Rekod Payroll Mock 3", category: "Advanced", amount: 18420.15, status: "Verified" },
  ],
  "payment-methods": [
    { id: 1, code: "EFT", name: "Electronic Fund Transfer", category: "EFT", amount: 0, status: "Aktif" },
    { id: 2, code: "CEK", name: "Pembayaran Cek", category: "CEK", amount: 0, status: "Aktif" },
    { id: 3, code: "HOST", name: "Host To Host", category: "HOST_TO_HOST", amount: 0, status: "Aktif" },
  ],
  banks: [
    { id: 1, code: "MBBEMYKL", name: "Maybank Text File", category: "TXT", amount: 128, status: "Aktif" },
    { id: 2, code: "CIBBMYKL", name: "CIMB CSV Mapping", category: "CSV", amount: 96, status: "Aktif" },
    { id: 3, code: "RHBBMYKL", name: "RHB Fixed Length", category: "FIXED_LENGTH", amount: 144, status: "Aktif" },
  ],
};

export default function PayrollPhasePlaceholderPage({ breadcrumbItems, title, description, moduleKey = "default" }) {
  const rows = mockRows[moduleKey] || mockRows.default;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={breadcrumbItems}
        title={title}
        description={description}
        actionLabel="Add New"
        actionIcon={Plus}
        onAction={() => {}}
      />

      <SearchFilterBar
        title={`Carian & Penapis ${title}`}
        searchValue=""
        filters={[
          { label: "Status", type: "select", value: "", onChange: () => {}, options: ["Draft", "Aktif", "Pending Verification", "Verified"] },
          { label: "Kategori", type: "select", value: "", onChange: () => {}, options: ["Standard", "Advanced", "EFT", "CSV", "TXT"] },
        ]}
        actions={
          <>
            <Button variant="outline">
              <Eye className="h-4 w-4" />
              Preview
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Export Mock
            </Button>
          </>
        }
      />

      <DataTable
        columns={[
          { key: "code", header: "Kod / Rujukan" },
          { key: "name", header: "Nama / Tajuk" },
          { key: "category", header: "Kategori" },
          { key: "amount", header: "Nilai", render: (row) => formatCurrency(row.amount) },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
          {
            key: "action",
            header: "Tindakan",
            render: () => (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline">
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Button>
                <Button size="sm" variant="outline">
                  <Filter className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </div>
            ),
          },
        ]}
        data={rows}
      />
    </div>
  );
}
