import { Flex, Pagination, Typography } from "antd";
import dayjs from "dayjs";
import {
  PatientFormDrawer,
  usePatientDrawerForm,
} from "./PatientFormDrawer.tsx";
import { PatientsTable, usePatientsTable } from "./PatientsTable.tsx";

export function PatientsPage() {
  const patientsTable = usePatientsTable();
  const createDrawerForm = usePatientDrawerForm("create", "Patient added");
  const editDrawerForm = usePatientDrawerForm("edit", "Patient updated");
  const today = dayjs().format("YYYY-MM-DD");

  return (
    <>
      <Flex
        justify="space-between"
        align="end"
        gap="middle"
        wrap
        style={{ marginBottom: 16 }}
      >
        <header>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Patient Information
          </Typography.Title>
          <Typography.Text type="secondary">
            Enter and view patient records.
          </Typography.Text>
        </header>
        <Pagination {...patientsTable.pagination} />
      </Flex>
      <PatientsTable
        patientsTable={patientsTable}
        createPatient={() => {
          createDrawerForm.show();
        }}
        editPatient={editDrawerForm.show}
      />
      <Flex justify="end" style={{ marginTop: 16 }}>
        <Pagination {...patientsTable.pagination} />
      </Flex>
      <PatientFormDrawer
        title="New patient"
        drawerForm={createDrawerForm}
        today={today}
      />
      <PatientFormDrawer
        title="Edit patient"
        drawerForm={editDrawerForm}
        today={today}
        onDeleted={patientsTable.goToLastPageIfPastEnd}
      />
    </>
  );
}
