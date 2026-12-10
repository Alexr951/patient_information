import { Typography } from "antd";

export function PatientsHeader() {
  return (
    <header>
      <Typography.Title level={2} style={{ margin: 0 }}>
        Patient Information
      </Typography.Title>
      <Typography.Text type="secondary">
        Enter and view patient records.
      </Typography.Text>
    </header>
  );
}
