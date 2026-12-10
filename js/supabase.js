
import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "MASUKKAN_SUPABASE_URL";
const SUPABASE_PUBLISHABLE_KEY = "MASUKKAN_PUBLISHABLE_KEY";

if (
  SUPABASE_URL === "MASUKKAN_SUPABASE_URL" ||
  SUPABASE_PUBLISHABLE_KEY === "MASUKKAN_PUBLISHABLE_KEY"
) {
  throw new Error("Konfigurasi Supabase belum diisi.");
}

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
