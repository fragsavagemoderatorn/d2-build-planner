import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!url || !anonKey) {
  // You'll see this in the browser console if you forgot to set up
  // .env.local (locally) or Environment Variables (on Vercel).
  console.warn(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Check your Environment Variables."
  );
}

export const supabase = createClient(url, anonKey);
