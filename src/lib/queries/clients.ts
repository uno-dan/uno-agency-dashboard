import { createClient } from "@/lib/supabase/server";

export async function getClients() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, code, monthly_retainer_aud, services_active, website_url")
    .order("name");

  if (error) throw error;
  return data;
}

export async function getClientByCode(code: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*, projects(*)")
    .eq("code", code.toUpperCase())
    .single();

  if (error) throw error;
  return data;
}
