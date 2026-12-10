import { describe, expect, it } from "vitest";
import {
  dateOfBirthError,
  isValidPostalCode,
  toPatientInsert,
  type PatientFormValues,
} from "./patientValidation.ts";

describe("isValidPostalCode", () => {
  it.each(["12345", "02108", "12345-6789"])("accepts %s", (postalCode) => {
    expect(isValidPostalCode(postalCode)).toBe(true);
  });

  it.each(["", "1234", "123456", "12345-678", "12345 6789", "abcde", "12345-"])(
    "rejects %j",
    (postalCode) => {
      expect(isValidPostalCode(postalCode)).toBe(false);
    },
  );
});

describe("dateOfBirthError", () => {
  const today = "2026-12-09";

  it("rejects a date after today", () => {
    expect(dateOfBirthError("2026-12-10", today)).toBe(
      "Date of birth can't be in the future",
    );
  });

  it("rejects a date before 1900", () => {
    expect(dateOfBirthError("1899-12-31", today)).toBe(
      "Date of birth must be on or after 1900-01-01",
    );
  });

  it.each(["1900-01-01", "1985-04-12", "2026-12-09"])(
    "accepts %s",
    (dateOfBirth) => {
      expect(dateOfBirthError(dateOfBirth, today)).toBeUndefined();
    },
  );
});

describe("toPatientInsert", () => {
  const formValues: PatientFormValues = {
    first_name: "  Priya ",
    middle_name: " Lakshmi  ",
    last_name: "\tRaman\n",
    date_of_birth: "1985-04-12",
    status: "active",
    street_address: " 1550 Cedar Hollow Lane ",
    city: " Austin ",
    state: "TX",
    postal_code: " 78701 ",
  };

  it("trims every string", () => {
    expect(toPatientInsert(formValues)).toEqual({
      first_name: "Priya",
      middle_name: "Lakshmi",
      last_name: "Raman",
      date_of_birth: "1985-04-12",
      status: "active",
      street_address: "1550 Cedar Hollow Lane",
      city: "Austin",
      state: "TX",
      postal_code: "78701",
    });
  });

  it.each([undefined, null, "", "   "])(
    "turns a middle name of %j into null",
    (middleName) => {
      expect(
        toPatientInsert({ ...formValues, middle_name: middleName }).middle_name,
      ).toBeNull();
    },
  );
});
