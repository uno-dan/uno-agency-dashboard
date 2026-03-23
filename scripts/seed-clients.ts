import { config } from "dotenv";
config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

console.log("Connecting to:", SUPABASE_URL);
console.log("Key starts with:", SUPABASE_KEY?.slice(0, 20) + "...");

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
});

interface ClientConfig {
  name: string;
  code: string;
  clickup_folder_id: string;
  monthly_retainer_aud: number;
  website_url: string;
  website_platform: string;
  billing_notes?: string;
  reporting?: {
    services_active?: string[];
    gsc_property?: string | null;
    ga4_property_id?: string;
    google_ads_customer_id?: string;
    whatconverts_account_id?: number;
    whatconverts_profile_id?: number;
  };
  projects?: Array<{
    name: string;
    value_aud: number;
    budgeted_hours: number;
    start_date: string;
    end_date: string;
    clickup_list_ids: string[];
  }>;
}

async function seed() {
  const configPath = resolve(process.argv[2] || "../uno-agency-os/clients-config.json");
  const raw = JSON.parse(readFileSync(configPath, "utf-8"));
  const clients: ClientConfig[] = raw.clients;
  const listToFolder: Record<string, string> = raw._list_to_folder_map || {};

  console.log(`Seeding ${clients.length} clients...`);

  for (const c of clients) {
    const { data: inserted, error } = await supabase
      .from("clients")
      .upsert({
        name: c.name,
        code: c.code,
        monthly_retainer_aud: c.monthly_retainer_aud,
        website_url: c.website_url,
        website_platform: c.website_platform,
        clickup_folder_id: c.clickup_folder_id,
        gsc_property: c.reporting?.gsc_property || null,
        ga4_property_id: c.reporting?.ga4_property_id || null,
        google_ads_customer_id: c.reporting?.google_ads_customer_id || null,
        whatconverts_account_id: c.reporting?.whatconverts_account_id?.toString() || null,
        whatconverts_profile_id: c.reporting?.whatconverts_profile_id?.toString() || null,
        services_active: c.reporting?.services_active || [],
        billing_notes: c.billing_notes || null,
      }, { onConflict: "code" })
      .select()
      .single();

    if (error) {
      console.error(`Error seeding ${c.name}:`, error.message);
      continue;
    }

    console.log(`  Seeded: ${c.name} (${c.code})`);

    if (c.projects?.length) {
      for (const p of c.projects) {
        const { error: projError } = await supabase
          .from("projects")
          .upsert({
            client_id: inserted.id,
            name: p.name,
            value_aud: p.value_aud,
            budgeted_hours: p.budgeted_hours,
            start_date: p.start_date,
            end_date: p.end_date,
            clickup_list_ids: p.clickup_list_ids,
          }, { onConflict: "client_id,name" });

        if (projError) console.error(`    Project error (${p.name}):`, projError.message);
        else console.log(`    Project: ${p.name}`);
      }
    }
  }

  // Seed list-to-folder map
  const entries = Object.entries(listToFolder).map(([list_id, folder_id]) => ({
    list_id,
    folder_id,
  }));

  if (entries.length) {
    const { error } = await supabase
      .from("clickup_list_to_folder")
      .upsert(entries, { onConflict: "list_id" });

    if (error) console.error("List-to-folder map error:", error.message);
    else console.log(`  Seeded ${entries.length} list-to-folder mappings`);
  }

  console.log("Done.");
}

seed().catch(console.error);
