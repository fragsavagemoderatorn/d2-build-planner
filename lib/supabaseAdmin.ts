import { createClient } from "@supabase/supabase-js";

// WARNING: only import this file in server-side code
// (app/api/**/route.ts). SUPABASE_SERVICE_ROLE_KEY must never end up
// in code that runs in the browser.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
});
