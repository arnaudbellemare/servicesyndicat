import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";

const config = {
  url: process.env.SERVICE_RLS_SUPABASE_URL,
  anonKey: process.env.SERVICE_RLS_SUPABASE_ANON_KEY,
  email: process.env.SERVICE_RLS_EMAIL,
  password: process.env.SERVICE_RLS_PASSWORD,
  allowedFeeId: process.env.SERVICE_RLS_ALLOWED_FEE_ID,
  deniedFeeId: process.env.SERVICE_RLS_DENIED_FEE_ID,
  deniedRequestId: process.env.SERVICE_RLS_DENIED_REQUEST_ID
};

const isConfigured = Boolean(
  config.url &&
    config.anonKey &&
    config.email &&
    config.password &&
    config.allowedFeeId &&
    config.deniedFeeId
);

const suite = isConfigured ? describe : describe.skip;
let client: ReturnType<typeof createClient> | null = null;

suite("Service RLS integration", () => {
  beforeAll(async () => {
    client = createClient(config.url!, config.anonKey!);
    const { error } = await client.auth.signInWithPassword({
      email: config.email!,
      password: config.password!
    });
    if (error) throw error;
  });

  afterAll(async () => {
    if (client) {
      await client.auth.signOut();
    }
  });

  it("allows the user to read an allowed condo fee", async () => {
    const { data, error } = await client!
      .from("condo_fees")
      .select("id")
      .eq("id", config.allowedFeeId!)
      .maybeSingle<{ id: string }>();

    expect(error).toBeNull();
    expect(data?.id).toBe(config.allowedFeeId);
  });

  it("blocks the user from reading a denied condo fee", async () => {
    const { data, error } = await client!
      .from("condo_fees")
      .select("id")
      .eq("id", config.deniedFeeId!)
      .maybeSingle<{ id: string }>();

    expect(error).toBeNull();
    expect(data).toBeNull();
  });

  it.skipIf(!config.deniedRequestId)("blocks the user from reading a denied request", async () => {
    const { data, error } = await client!
      .from("requests")
      .select("id")
      .eq("id", config.deniedRequestId!)
      .maybeSingle<{ id: string }>();

    expect(error).toBeNull();
    expect(data).toBeNull();
  });
});
