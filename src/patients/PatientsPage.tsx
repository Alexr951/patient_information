import dayjs from "dayjs";
import {
  PatientFormDrawer,
  usePatientDrawerForm,
} from "./PatientFormDrawer.tsx";
import { PatientsTable } from "./PatientsTable.tsx";

export function PatientsPage() {
  const createDrawerForm = usePatientDrawerForm("create", "Patient added");
  const editDrawerForm = usePatientDrawerForm("edit", "Patient updated");
  const today = dayjs().format("YYYY-MM-DD");

  return (
    <>
      <PatientsTable
        createPatient={() => {
          createDrawerForm.show();
        }}
        editPatient={editDrawerForm.show}
      />
      <PatientFormDrawer
        title="New patient"
        drawerForm={createDrawerForm}
        today={today}
      />
      <PatientFormDrawer
        title="Edit patient"
        drawerForm={editDrawerForm}
        today={today}
      />
    </>
  );
}
