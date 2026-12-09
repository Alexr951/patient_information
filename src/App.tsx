import { useNotificationProvider } from "@refinedev/antd";
import { Refine } from "@refinedev/core";
import { dataProvider } from "@refinedev/supabase";
import { App as AntdApp, ConfigProvider, Layout, Typography } from "antd";
import "antd/dist/reset.css";
import { PatientsPage } from "./patients/PatientsPage.tsx";
import { supabaseClient } from "./supabaseClient.ts";

export function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#2f6f73" } }}>
      <AntdApp>
        <Refine
          dataProvider={dataProvider(supabaseClient)}
          notificationProvider={useNotificationProvider}
        >
          <Layout style={{ minHeight: "100vh" }}>
            <Layout.Content
              style={{
                padding: 24,
                maxWidth: 1200,
                width: "100%",
                margin: "0 auto",
              }}
            >
              <header style={{ marginBottom: 24 }}>
                <Typography.Title level={2} style={{ margin: 0 }}>
                  Patient Information
                </Typography.Title>
                <Typography.Text type="secondary">
                  Enter and view patient records.
                </Typography.Text>
              </header>
              <PatientsPage />
            </Layout.Content>
          </Layout>
        </Refine>
      </AntdApp>
    </ConfigProvider>
  );
}
