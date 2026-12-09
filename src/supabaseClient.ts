import { createClient } from "@refinedev/supabase";
import type { Database } from "./database.types.ts";

function requireEnv(name: string, value: unknown): string {
  if (typeof value !== "string" || value === "") {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env and set it.`,
    );
  }
  return value;
}

export const supabaseClient = createClient<Database>(
  requireEnv("VITE_SUPABASE_URL", import.meta.env.VITE_SUPABASE_URL),
  requireEnv(
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  ),
);
