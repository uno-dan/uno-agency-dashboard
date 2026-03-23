import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const supabase = await createClient();

  const updates: Record<string, unknown> = {};
  if (body.monthly_retainer_aud !== undefined)
    updates.monthly_retainer_aud = body.monthly_retainer_aud;
  if (body.billing_notes !== undefined)
    updates.billing_notes = body.billing_notes;
  updates.updated_at = new Date().toISOString();

  const { error } = await supabase
    .from("clients")
    .update(updates)
    .eq("id", id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ status: "ok" });
}
