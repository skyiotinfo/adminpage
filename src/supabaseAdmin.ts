import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://nntytldbmnjraytdmasp.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5udHl0bGRibW5qcmF5dGRtYXNwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTI4NzQxMiwiZXhwIjoyMDc2ODYzNDEyfQ.inG6F2lzHE17xTLWKviZc7lfjk7ERQl4qs_9e0mklR0"; // ⚠ never expose in frontend

export const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
