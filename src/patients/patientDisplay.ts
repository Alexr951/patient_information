import dayjs from "dayjs";
import type { Enums, Tables } from "../database.types.ts";

export const patientStatusLabels: Record<Enums<"patient_status">, string> = {
  inquiry: "Inquiry",
  onboarding: "Onboarding",
  active: "Active",
  churned: "Churned",
};

export const patientStatusColors: Record<Enums<"patient_status">, string> = {
  inquiry: "blue",
  onboarding: "gold",
  active: "green",
  churned: "default",
};

export const usStateNames: Record<Enums<"us_state">, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
};

export function formatPatientName(
  patient: Pick<Tables<"patients">, "first_name" | "middle_name" | "last_name">,
): string {
  const givenNames =
    patient.middle_name === null
      ? patient.first_name
      : `${patient.first_name} ${patient.middle_name}`;
  return `${patient.last_name}, ${givenNames}`;
}

export function calculateAge(dateOfBirth: string, today: string): number {
  const yearsApart =
    Number(today.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  const birthdayReached = today.slice(5) >= dateOfBirth.slice(5);
  return birthdayReached ? yearsApart : yearsApart - 1;
}

export function formatDateOfBirthWithAge(
  dateOfBirth: string,
  today: string,
): string {
  return `${dateOfBirth} (${String(calculateAge(dateOfBirth, today))})`;
}

export function formatLocation(
  patient: Pick<Tables<"patients">, "city" | "state">,
): string {
  return `${patient.city}, ${patient.state}`;
}

export function formatDateAdded(createdAt: string): string {
  return dayjs(createdAt).format("YYYY-MM-DD");
}
