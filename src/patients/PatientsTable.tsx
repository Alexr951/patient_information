import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { getDefaultSortOrder, useTable } from "@refinedev/antd";
import type { CrudFilter, CrudSort } from "@refinedev/core";
import {
  Button,
  Card,
  Flex,
  Input,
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
      value:
        trimmedLastName === ""
          ? undefined
          : trimmedLastName.replace(/[\\%_*]/g, "\\$&"),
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

export function usePatientsTable() {
  const table = useTable<Tables<"patients">>({
    resource: "patients",
    pagination: { pageSize: 20 },
    sorters: { initial: [{ field: "last_name", order: "asc" }] },
  });
  const { currentPage, setCurrentPage, pageSize, result } = table;

  function searchByLastName(lastName: string) {
    table.setFilters(lastNameFilters(lastName));
    setCurrentPage(1);
  }

  function goToLastPageIfPastEnd() {
    if (result.total === undefined) {
      throw new Error("Patient count is not loaded");
    }
    const lastPage = Math.max(1, Math.ceil((result.total - 1) / pageSize));
    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }

  return {
    ...table,
    pagination: {
      ...table.tableProps.pagination,
      itemRender: undefined,
      showSizeChanger: false,
      onChange: setCurrentPage,
    },
    searchByLastName,
    goToLastPageIfPastEnd,
  };
}

type PatientsTableProps = {
  patientsTable: ReturnType<typeof usePatientsTable>;
  createPatient: () => void;
  editPatient: (patientId: string) => void;
};

export function PatientsTable({
  patientsTable,
  createPatient,
  editPatient,
}: PatientsTableProps) {
  const { tableProps, filters, sorters, pagination, searchByLastName } =
    patientsTable;

  return (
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
        <Button type="primary" icon={<PlusOutlined />} onClick={createPatient}>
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
  );
}
