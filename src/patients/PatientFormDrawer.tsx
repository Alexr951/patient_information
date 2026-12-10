import { DeleteButton, useDrawerForm } from "@refinedev/antd";
import type { HttpError } from "@refinedev/core";
import { Button, Drawer, Flex, Form } from "antd";
import { useId } from "react";
import type { Tables } from "../database.types.ts";
import { PatientFormFields } from "./PatientFormFields.tsx";
import {
  toPatientInsert,
  type PatientFormValues,
} from "./patientValidation.ts";

function errorMessage(error: unknown): string {
  return typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
    ? error.message
    : JSON.stringify(error);
}

export function usePatientDrawerForm(
  action: "create" | "edit",
  successMessage: string,
) {
  return useDrawerForm<Tables<"patients">, HttpError, PatientFormValues>({
    action,
    resource: "patients",
    redirect: false,
    successNotification: { message: successMessage, type: "success" },
    errorNotification: (error) => ({
      description: "Could not save patient",
      message: errorMessage(error),
      type: "error",
    }),
  });
}

type PatientFormDrawerProps = {
  title: string;
  drawerForm: ReturnType<typeof usePatientDrawerForm>;
  today: string;
  onDeleted?: () => void;
};

export function PatientFormDrawer({
  title,
  drawerForm,
  today,
  onDeleted,
}: PatientFormDrawerProps) {
  const { drawerProps, formProps, saveButtonProps, deleteButtonProps, close } =
    drawerForm;
  const formName = useId();

  function savePatient(values: PatientFormValues) {
    return formProps.onFinish?.(toPatientInsert(values));
  }

  return (
    <Drawer
      {...drawerProps}
      title={title}
      afterOpenChange={(open) => {
        if (!open) {
          formProps.form.resetFields();
        }
      }}
      footer={
        <Flex justify="end" gap="small">
          {deleteButtonProps.recordItemId === undefined ? null : (
            <DeleteButton
              {...deleteButtonProps}
              type="primary"
              danger
              resource="patients"
              confirmTitle="Delete this patient permanently?"
              onSuccess={(response) => {
                deleteButtonProps.onSuccess?.(response);
                onDeleted?.();
              }}
              successNotification={{
                message: "Patient deleted",
                type: "success",
              }}
              errorNotification={(error) => ({
                description: "Could not delete patient",
                message: errorMessage(error),
                type: "error",
              })}
              style={{ marginRight: "auto" }}
            />
          )}
          <Button onClick={close}>Cancel</Button>
          <Button type="primary" {...saveButtonProps}>
            Save
          </Button>
        </Flex>
      }
    >
      <Form
        {...formProps}
        name={formName}
        layout="vertical"
        autoComplete="off"
        onFinish={savePatient}
      >
        <PatientFormFields today={today} />
      </Form>
    </Drawer>
  );
}
