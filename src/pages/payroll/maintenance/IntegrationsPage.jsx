import { useMemo, useState } from "react";
import { Globe2 } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import SearchFilterBar from "@/components/common/SearchFilterBar";
import DataTable from "@/components/common/DataTable";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import payrollStorageService from "@/services/payrollStorageService";

function filterRows(rows, keyword) {
  const search = keyword.trim().toLowerCase();
  if (!search) return rows;
  return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(search));
}

export default function IntegrationsPage() {
  payrollStorageService.seedIfEmpty();

  const [activeTab, setActiveTab] = useState("apis");
  const [search, setSearch] = useState("");

  const integrationConfigs = payrollStorageService.getAll("payroll_integrations");
  const bankRows = payrollStorageService.getAll("payroll_banks");
  const paymentMethodRows = payrollStorageService.getAll("payroll_payment_methods");
  const agencyRows = payrollStorageService.getAll("payroll_agencies");
  const salaryCodeRows = payrollStorageService.getAll("payroll_salary_codes");
  const employeeRows = payrollStorageService.getAll("payroll_employees");
  const referenceData = payrollStorageService.getIntegrationReferenceData();
  const appointmentTypeRows = useMemo(
    () =>
      (referenceData.appointmentTypes || []).map((item, index) => ({
        id: `APT-${index + 1}`,
        appointmentType: item.value,
        source: "Tetapan Integrasi",
        status: "Aktif",
      })),
    [referenceData.appointmentTypes],
  );
  const employeeStatusRows = useMemo(
    () =>
      (referenceData.employeeStatuses || []).map((item, index) => ({
        id: `STS-${index + 1}`,
        employeeStatus: item.value,
        source: "Tetapan Integrasi",
        status: "Aktif",
      })),
    [referenceData.employeeStatuses],
  );
  const departmentRows = useMemo(
    () =>
      Array.from(
        new Set(employeeRows.map((item) => item.jabatan || item.department).filter(Boolean)),
      )
        .sort((a, b) => String(a).localeCompare(String(b)))
        .map((value, index) => ({
          id: `DEP-${index + 1}`,
          department: value,
          source: "Master Pekerja",
          status: "Aktif",
        })),
    [employeeRows],
  );
  const positionRows = useMemo(
    () =>
      Array.from(
        new Set(employeeRows.map((item) => item.jawatan || item.position).filter(Boolean)),
      )
        .sort((a, b) => String(a).localeCompare(String(b)))
        .map((value, index) => ({
          id: `POS-${index + 1}`,
          position: value,
          source: "Master Pekerja",
          status: "Aktif",
        })),
    [employeeRows],
  );

  const costCentreRows = useMemo(
    () =>
      referenceData.costCenters.map((item, index) => ({
        id: `CC-${index + 1}`,
        costCenter: item.value,
        source: "Mock API Integrasi",
        status: "Aktif",
      })),
    [referenceData.costCenters],
  );

  const accountCodeRows = useMemo(
    () =>
      referenceData.accountCodes.map((item, index) => {
        const matchingSalaryCode = salaryCodeRows.find(
          (salaryCode) =>
            salaryCode.accountCodeDebit === item.value ||
            salaryCode.accountCodeCredit === item.value ||
            salaryCode.accountCode === item.value ||
            salaryCode.votDebit === item.value ||
            salaryCode.votCredit === item.value,
        );

        return {
          id: `AC-${index + 1}`,
          accountCode: item.value,
          relatedSalaryCode: matchingSalaryCode ? `${matchingSalaryCode.salaryCode} - ${matchingSalaryCode.salaryName}` : "-",
          status: "Aktif",
        };
      }),
    [referenceData.accountCodes, salaryCodeRows],
  );

  const filteredByTab = useMemo(() => {
    const mapping = {
      apis: filterRows(integrationConfigs, search),
      "cost-centers": filterRows(costCentreRows, search),
      "account-codes": filterRows(accountCodeRows, search),
      "payment-methods": filterRows(paymentMethodRows, search),
      "bank-codes": filterRows(bankRows, search),
      "agency-codes": filterRows(agencyRows, search),
      "appointment-types": filterRows(appointmentTypeRows, search),
      "employee-statuses": filterRows(employeeStatusRows, search),
      departments: filterRows(departmentRows, search),
      positions: filterRows(positionRows, search),
    };
    return mapping[activeTab] || [];
  }, [accountCodeRows, activeTab, agencyRows, appointmentTypeRows, bankRows, costCentreRows, departmentRows, employeeStatusRows, integrationConfigs, paymentMethodRows, positionRows, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbItems={["Pengurusan Gaji", "Penyelenggaraan", "Integrasi"]}
        title="Integrasi"
        description="Semua API mock dan senarai rujukan integrasi untuk pusat kos, kod akaun, bank code dan kod agensi bayaran dikumpulkan di sini."
      />

      <SearchFilterBar
        title="Carian Data Integrasi"
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => setSearch("")}
        filters={[]}
        actions={<p className="text-sm text-slate-500">{filteredByTab.length} rekod</p>}
      />

      <Tabs value={activeTab}>
        <TabsList>
          <TabsTrigger value="apis" activeValue={activeTab} onSelect={setActiveTab}>
            API Integrasi
          </TabsTrigger>
          <TabsTrigger value="cost-centers" activeValue={activeTab} onSelect={setActiveTab}>
            Senarai Pusat Kos
          </TabsTrigger>
          <TabsTrigger value="account-codes" activeValue={activeTab} onSelect={setActiveTab}>
            Senarai Kod Akaun
          </TabsTrigger>
          <TabsTrigger value="payment-methods" activeValue={activeTab} onSelect={setActiveTab}>
            Kaedah Bayaran
          </TabsTrigger>
          <TabsTrigger value="bank-codes" activeValue={activeTab} onSelect={setActiveTab}>
            Senarai Bank Code
          </TabsTrigger>
          <TabsTrigger value="agency-codes" activeValue={activeTab} onSelect={setActiveTab}>
            Senarai Kod Agensi
          </TabsTrigger>
          <TabsTrigger value="appointment-types" activeValue={activeTab} onSelect={setActiveTab}>
            Taraf Lantikan
          </TabsTrigger>
          <TabsTrigger value="employee-statuses" activeValue={activeTab} onSelect={setActiveTab}>
            Status Pekerja
          </TabsTrigger>
          <TabsTrigger value="departments" activeValue={activeTab} onSelect={setActiveTab}>
            Jabatan
          </TabsTrigger>
          <TabsTrigger value="positions" activeValue={activeTab} onSelect={setActiveTab}>
            Jawatan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="apis" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "integrationName", header: "Nama Integrasi" },
              { key: "integrationType", header: "Jenis Integrasi" },
              { key: "endpointUrl", header: "Endpoint Mock" },
              { key: "method", header: "Method" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada konfigurasi integrasi dijumpai."
          />
        </TabsContent>

        <TabsContent value="cost-centers" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "costCenter", header: "Pusat Kos" },
              { key: "source", header: "Sumber" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada pusat kos dijumpai."
          />
        </TabsContent>

        <TabsContent value="account-codes" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "accountCode", header: "Kod Akaun" },
              { key: "relatedSalaryCode", header: "Rujukan Kod Gaji" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada kod akaun dijumpai."
          />
        </TabsContent>

        <TabsContent value="payment-methods" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "methodCode", header: "Kod Kaedah Bayaran" },
              { key: "methodName", header: "Nama Kaedah Bayaran" },
              { key: "outputType", header: "Output Type" },
              { key: "deliveryChannel", header: "Saluran" },
              { key: "integrationFlow", header: "Flow Integrasi" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada kaedah bayaran dijumpai."
          />
        </TabsContent>

        <TabsContent value="bank-codes" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "bankCode", header: "Bank Code" },
              { key: "bankName", header: "Nama Bank" },
              { key: "fileFormat", header: "Format Fail" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada bank code dijumpai."
          />
        </TabsContent>

        <TabsContent value="agency-codes" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "agencyCode", header: "Kod Agensi" },
              { key: "agencyName", header: "Nama Agensi" },
              { key: "paymentMethod", header: "Kaedah Bayaran" },
              { key: "bankCode", header: "Bank Code" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada kod agensi dijumpai."
          />
        </TabsContent>

        <TabsContent value="appointment-types" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "appointmentType", header: "Taraf Lantikan" },
              { key: "source", header: "Sumber" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada taraf lantikan dijumpai."
          />
        </TabsContent>

        <TabsContent value="employee-statuses" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "employeeStatus", header: "Status Pekerja" },
              { key: "source", header: "Sumber" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada status pekerja dijumpai."
          />
        </TabsContent>

        <TabsContent value="departments" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "department", header: "Jabatan" },
              { key: "source", header: "Sumber" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada jabatan dijumpai."
          />
        </TabsContent>

        <TabsContent value="positions" activeValue={activeTab}>
          <DataTable
            columns={[
              { key: "position", header: "Jawatan" },
              { key: "source", header: "Sumber" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            data={filteredByTab}
            emptyMessage="Tiada jawatan dijumpai."
          />
        </TabsContent>
      </Tabs>

      {!filteredByTab.length ? (
        <EmptyState
          icon={Globe2}
          title="Tiada data integrasi"
          description="Tambah atau semak semula seed mock integration untuk melihat senarai rujukan."
        />
      ) : null}
    </div>
  );
}
