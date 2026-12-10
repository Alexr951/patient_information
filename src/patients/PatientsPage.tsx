import { getDefaultSortOrder, useTable } from "@refinedev/antd";
import type { CrudFilter, CrudSort } from "@refinedev/core";
import { Card, Flex, Input, Table, Tag, type TableColumnsType } from "antd";
import dayjs from "dayjs";
import { Constants, type Enums, type Tables } from "../database.types.ts";
import {
  formatDateAdded,
  formatDateOfBirthWithAge,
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

function patientColumns(
  filters: CrudFilter[],
  sorters: CrudSort[],
  today: string,
): TableColumnsType<Tables<"patients">> {
  return [
    {
      title: "Name",
      dataIndex: "last_name",
      sorter: true,
      sortOrder: getDefaultSortOrder("last_name", sorters),
      render: (_, patient) => formatPatientName(patient),
    },
    {
      title: "Date of birth",
      dataIndex: "date_of_birth",
      sorter: true,
      sortOrder: getDefaultSortOrder("date_of_birth", sorters),
      render: (_, patient) =>
        formatDateOfBirthWithAge(patient.date_of_birth, today),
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
  ];
}

export function PatientsPage() {
  const { tableProps, filters, sorters, setFilters, setCurrentPage } = useTable<
    Tables<"patients">
  >({
    resource: "patients",
    pagination: { pageSize: 20 },
    sorters: { initial: [{ field: "last_name", order: "asc" }] },
  });
  const today = dayjs().format("YYYY-MM-DD");

  function searchByLastName(lastName: string) {
    const trimmedLastName = lastName.trim();
    setFilters([
      {
        field: "last_name",
        operator: "contains",
        value: trimmedLastName === "" ? undefined : trimmedLastName,
      },
    ]);
    setCurrentPage(1);
  }

  return (
    <Card>
      <Flex justify="space-between" gap="middle" style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Search by last name"
          aria-label="Search by last name"
          allowClear
          onSearch={searchByLastName}
          style={{ maxWidth: 320 }}
        />
      </Flex>
      <Table
        {...tableProps}
        pagination={{ ...tableProps.pagination, itemRender: undefined }}
        rowKey="id"
        columns={patientColumns(filters, sorters, today)}
        scroll={{ x: "max-content" }}
      />
    </Card>
  );
}
