import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { getDefaultSortOrder, useTable } from "@refinedev/antd";
import type { CrudFilter, CrudSort } from "@refinedev/core";
import {
  Button,
  Card,
  Flex,
  Input,
  Pagination,
  Table,
  Tag,
  type TableColumnsType,
} from "antd";
import { Constants, type Enums, type Tables } from "../database.types.ts";
import {
  formatDateAdded,
  formatLocation,
  formatPatientName,
  patientStatusColors,
  patientStatusLabels,
} from "./patientDisplay.ts";
import { PatientsHeader } from "./PatientsHeader.tsx";

function isPatientStatus(value: unknown): value is Enums<"patient_status"> {
  return Constants.public.Enums.patient_status.some(
    (status) => status === value,
  );
}

function selectedStatuses(
  filters: CrudFilter[],
): Enums<"patient_status">[] | null {
  const statusFilter = filters.find(
    (filter) => "field" in filter && filter.field === "status",
  );
  const value: unknown = statusFilter?.value;
  return Array.isArray(value) ? value.filter(isPatientStatus) : null;
}

const nameColumnWidth = 256;

function lastNameFilters(lastName: string): CrudFilter[] {
  const trimmedLastName = lastName.trim();
  return [
    {
      field: "last_name",
      operator: "contains",
      value: trimmedLastName === "" ? undefined : trimmedLastName,
    },
  ];
}

function patientColumns(
  filters: CrudFilter[],
  sorters: CrudSort[],
  editPatient: (patientId: string) => void,
): TableColumnsType<Tables<"patients">> {
  return [
    {
      title: "Name",
      dataIndex: "last_name",
      width: nameColumnWidth,
      sorter: true,
      sortOrder: getDefaultSortOrder("last_name", sorters),
      render: (_, patient) => formatPatientName(patient),
    },
    {
      title: "Date of birth",
      dataIndex: "date_of_birth",
      sorter: true,
      sortOrder: getDefaultSortOrder("date_of_birth", sorters),
    },
    {
      title: "Status",
      dataIndex: "status",
      filters: Constants.public.Enums.patient_status.map((status) => ({
        text: patientStatusLabels[status],
        value: status,
      })),
      filteredValue: selectedStatuses(filters),
      render: (_, patient) => (
        <Tag color={patientStatusColors[patient.status]}>
          {patientStatusLabels[patient.status]}
        </Tag>
      ),
    },
    {
      title: "Location",
      render: (_, patient) => formatLocation(patient),
    },
    {
      title: "Date added",
      dataIndex: "created_at",
      sorter: true,
      sortOrder: getDefaultSortOrder("created_at", sorters),
      render: (_, patient) => formatDateAdded(patient.created_at),
    },
    {
      title: "Actions",
      fixed: "right",
      render: (_, patient) => (
        <Button
          icon={<EditOutlined />}
          onClick={() => {
            editPatient(patient.id);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];
}

export function PatientsTable({
  createPatient,
  editPatient,
}: {
  createPatient: () => void;
  editPatient: (patientId: string) => void;
}) {
  const { tableProps, filters, sorters, setFilters, setCurrentPage } = useTable<
    Tables<"patients">
  >({
    resource: "patients",
    pagination: { pageSize: 20 },
    sorters: { initial: [{ field: "last_name", order: "asc" }] },
  });

  const pagination = { ...tableProps.pagination, itemRender: undefined };

  function searchByLastName(lastName: string) {
    setFilters(lastNameFilters(lastName));
    setCurrentPage(1);
  }

  return (
    <>
      <Flex
        justify="space-between"
        align="end"
        gap="middle"
        wrap
        style={{ marginBottom: 16 }}
      >
        <PatientsHeader />
        <Pagination {...pagination} onChange={setCurrentPage} />
      </Flex>
      <Card>
        <Flex
          justify="space-between"
          align="center"
          gap="middle"
          wrap
          style={{ marginBottom: 16 }}
        >
          <Input.Search
            placeholder="Search by last name"
            aria-label="Search by last name"
            allowClear
            onSearch={searchByLastName}
            style={{ width: nameColumnWidth }}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={createPatient}
          >
            New patient
          </Button>
        </Flex>
        <Table
          {...tableProps}
          pagination={{ ...pagination, position: ["none"] }}
          rowKey="id"
          columns={patientColumns(filters, sorters, editPatient)}
          scroll={{ x: "max-content" }}
        />
      </Card>
      <Flex justify="end" style={{ marginTop: 16 }}>
        <Pagination {...pagination} onChange={setCurrentPage} />
      </Flex>
    </>
  );
}
