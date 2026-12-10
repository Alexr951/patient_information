import { describe, expect, it } from "vitest";
import {
  calculateAge,
  formatDateOfBirthWithAge,
  formatPatientName,
} from "./patientDisplay.ts";

describe("formatPatientName", () => {
  it("formats last, first and middle name", () => {
    expect(
      formatPatientName({
        first_name: "Priya",
        middle_name: "Lakshmi",
        last_name: "Raman",
      }),
    ).toBe("Raman, Priya Lakshmi");
  });

  it("omits a missing middle name", () => {
    expect(
      formatPatientName({
        first_name: "Daniel",
        middle_name: null,
        last_name: "Okafor",
      }),
    ).toBe("Okafor, Daniel");
  });
});

describe("calculateAge", () => {
  it("counts the new year on the birthday", () => {
    expect(calculateAge("1985-04-12", "2025-04-12")).toBe(40);
  });

  it("does not count the new year the day before the birthday", () => {
    expect(calculateAge("1985-04-12", "2025-04-11")).toBe(39);
  });

  it("counts the new year the day after the birthday", () => {
    expect(calculateAge("1985-04-12", "2025-04-13")).toBe(40);
  });
});

describe("formatDateOfBirthWithAge", () => {
  it("shows the date followed by the age", () => {
    expect(formatDateOfBirthWithAge("1985-04-12", "2025-12-09")).toBe(
      "1985-04-12 (40)",
    );
  });
});
