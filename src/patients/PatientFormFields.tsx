import { DatePicker, Form, Input, Select, Typography } from "antd";
import dayjs from "dayjs";
import { Constants } from "../database.types.ts";
import { patientStatusLabels, usStateNames } from "./patientDisplay.ts";
import {
  dateOfBirthError,
  patientFormRules,
  patientTextMaxLengths,
} from "./patientValidation.ts";

const statusOptions = Constants.public.Enums.patient_status.map((status) => ({
  value: status,
  label: patientStatusLabels[status],
}));

const stateOptions = Constants.public.Enums.us_state.map((state) => ({
  value: state,
  label: `${state} (${usStateNames[state]})`,
}));

function toDatePickerProps(dateOfBirth: unknown) {
  return {
    value: typeof dateOfBirth === "string" ? dayjs(dateOfBirth) : null,
  };
}

function fromDatePickerValue(date: unknown) {
  return dayjs.isDayjs(date) ? date.format("YYYY-MM-DD") : undefined;
}

export function PatientFormFields({ today }: { today: string }) {
  const rules = patientFormRules(today);

  return (
    <>
      <Typography.Title level={5}>Name</Typography.Title>
      <Form.Item label="First name" name="first_name" rules={rules.first_name}>
        <Input maxLength={patientTextMaxLengths.first_name} />
      </Form.Item>
      <Form.Item
        label="Middle name"
        name="middle_name"
        rules={rules.middle_name}
      >
        <Input maxLength={patientTextMaxLengths.middle_name} />
      </Form.Item>
      <Form.Item label="Last name" name="last_name" rules={rules.last_name}>
        <Input maxLength={patientTextMaxLengths.last_name} />
      </Form.Item>

      <Typography.Title level={5}>Details</Typography.Title>
      <Form.Item
        label="Date of birth"
        name="date_of_birth"
        rules={rules.date_of_birth}
        getValueProps={toDatePickerProps}
        normalize={fromDatePickerValue}
      >
        <DatePicker
          format="YYYY-MM-DD"
          disabledDate={(date) =>
            dateOfBirthError(date.format("YYYY-MM-DD"), today) !== undefined
          }
          style={{ width: "100%" }}
        />
      </Form.Item>
      <Form.Item label="Status" name="status" rules={rules.status}>
        <Select options={statusOptions} placeholder="Select a status" />
      </Form.Item>

      <Typography.Title level={5}>Address</Typography.Title>
      <Form.Item
        label="Street address"
        name="street_address"
        rules={rules.street_address}
      >
        <Input maxLength={patientTextMaxLengths.street_address} />
      </Form.Item>
      <Form.Item label="City" name="city" rules={rules.city}>
        <Input maxLength={patientTextMaxLengths.city} />
      </Form.Item>
      <Form.Item label="State" name="state" rules={rules.state}>
        <Select
          showSearch
          optionFilterProp="label"
          options={stateOptions}
          placeholder="Select a state"
        />
      </Form.Item>
      <Form.Item label="ZIP" name="postal_code" rules={rules.postal_code}>
        <Input
          maxLength={patientTextMaxLengths.postal_code}
          placeholder="12345 or 12345-6789"
        />
      </Form.Item>
    </>
  );
}
