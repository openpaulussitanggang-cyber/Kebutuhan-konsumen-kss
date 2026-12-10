
import { createClient } from
  "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://plffvinsuaukcwrxhftf.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_t5pXUOSlOb9xk90vb65miA_ZWY7tKE6";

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
