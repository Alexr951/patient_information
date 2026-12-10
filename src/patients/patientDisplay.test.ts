import { describe, expect, it } from "vitest";
import { formatPatientName } from "./patientDisplay.ts";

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
