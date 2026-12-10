import type { FormRule } from "antd";
import type { TablesInsert } from "../database.types.ts";

export type PatientFormValues = Omit<
  TablesInsert<"patients">,
  "id" | "created_at" | "updated_at"
>;

type PatientTextField =
  | "first_name"
  | "middle_name"
  | "last_name"
  | "street_address"
  | "city"
  | "postal_code";

export const patientTextMaxLengths: Record<PatientTextField, number> = {
  first_name: 100,
  middle_name: 100,
  last_name: 100,
  street_address: 200,
  city: 100,
  postal_code: 10,
};

export const earliestDateOfBirth = "1900-01-01";

const postalCodePattern = /^\d{5}(-\d{4})?$/;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export function isValidPostalCode(postalCode: string): boolean {
  return postalCodePattern.test(postalCode);
}

export function dateOfBirthError(
  dateOfBirth: string,
  today: string,
): string | undefined {
  if (dateOfBirth === "") {
    return undefined;
  }
  if (!isoDatePattern.test(dateOfBirth)) {
    return "Enter a valid date";
  }
  if (dateOfBirth < earliestDateOfBirth) {
    return `Date of birth must be on or after ${earliestDateOfBirth}`;
  }
  if (dateOfBirth > today) {
    return "Date of birth can't be in the future";
  }
  return undefined;
}

function requiredTextRules(label: string, maxLength: number): FormRule[] {
  return [
    { required: true, whitespace: true, message: `${label} is required` },
    {
      max: maxLength,
      message: `${label} can be at most ${String(maxLength)} characters`,
    },
  ];
}

export function patientFormRules(
  today: string,
): Record<keyof PatientFormValues, FormRule[]> {
  return {
    first_name: requiredTextRules(
      "First name",
      patientTextMaxLengths.first_name,
    ),
    middle_name: [
      {
        max: patientTextMaxLengths.middle_name,
        message: `Middle name can be at most ${String(patientTextMaxLengths.middle_name)} characters`,
      },
    ],
    last_name: requiredTextRules("Last name", patientTextMaxLengths.last_name),
    date_of_birth: [
      { required: true, message: "Date of birth is required" },
      {
        validator: (_rule, dateOfBirth: unknown) => {
          const error =
            typeof dateOfBirth === "string"
              ? dateOfBirthError(dateOfBirth, today)
              : undefined;
          return error === undefined
            ? Promise.resolve()
            : Promise.reject(new Error(error));
        },
      },
    ],
    status: [{ required: true, message: "Select a status" }],
    street_address: requiredTextRules(
      "Street address",
      patientTextMaxLengths.street_address,
    ),
    city: requiredTextRules("City", patientTextMaxLengths.city),
    state: [{ required: true, message: "Select a state" }],
    postal_code: [
      { required: true, whitespace: true, message: "ZIP is required" },
      {
        validator: (_rule, postalCode: unknown) =>
          typeof postalCode !== "string" ||
          postalCode.trim() === "" ||
          isValidPostalCode(postalCode.trim())
            ? Promise.resolve()
            : Promise.reject(
                new Error(
                  "ZIP must be 5 digits or ZIP+4, e.g. 12345 or 12345-6789",
                ),
              ),
      },
    ],
  };
}

function trimToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === "" ? null : trimmed;
}

export function toPatientInsert(
  values: PatientFormValues,
): TablesInsert<"patients"> {
  return {
    first_name: values.first_name.trim(),
    middle_name: trimToNull(values.middle_name),
    last_name: values.last_name.trim(),
    date_of_birth: values.date_of_birth,
    status: values.status,
    street_address: values.street_address.trim(),
    city: values.city.trim(),
    state: values.state,
    postal_code: values.postal_code.trim(),
  };
}
