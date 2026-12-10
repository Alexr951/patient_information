import { useNotificationProvider } from "@refinedev/antd";
import {
  Refine,
  type BaseRecord,
  type DataProvider,
  type UpdateParams,
} from "@refinedev/core";
import { dataProvider } from "@refinedev/supabase";
import { App as AntdApp, ConfigProvider, Layout } from "antd";
import "antd/dist/reset.css";
import { PatientsPage } from "./patients/PatientsPage.tsx";
import { supabaseClient } from "./supabaseClient.ts";

const supabaseDataProvider = dataProvider(supabaseClient);

const patientsDataProvider: DataProvider = {
  ...supabaseDataProvider,
  update: async <TData extends BaseRecord, TVariables>(
    params: UpdateParams<TVariables>,
  ) => {
    const result = await supabaseDataProvider.update<TData, TVariables>(params);
    const updatedRecord: unknown = result.data;
    if (updatedRecord === undefined) {
      throw new Error(
        "This patient no longer exists. It may have been deleted.",
      );
    }
    return result;
  },
};

export function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#2f6f73" } }}>
      <AntdApp>
        <Refine
          dataProvider={patientsDataProvider}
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
              <PatientsPage />
            </Layout.Content>
          </Layout>
        </Refine>
      </AntdApp>
    </ConfigProvider>
  );
}
