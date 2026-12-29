"use server";

import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import {
  type CampaignRow,
  type CreateCampaignInput,
  createCampaignInputSchema,
  dbCampaignRowSchema,
  mapDbCampaignToRow,
} from "../_components/campaigns-table/schema";

export type CreateCampaignResult =
  | { ok: true; campaign: CampaignRow }
  | { ok: false; error: string };

export async function createCampaignAction(input: CreateCampaignInput): Promise<CreateCampaignResult> {
  const parsed = createCampaignInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the campaign fields and try again.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const values = parsed.data;
  const payload = {
    ...(user ? { user_id: user.id } : {}),
    campaign_code: values.campaignCode,
    name: values.name,
    channel: values.channel,
    objective: values.objective,
    status: values.status,
    budget: values.budget,
    spend: values.spend,
    impressions: values.impressions,
    clicks: values.clicks,
    conversions: values.conversions,
    roas: values.roas,
    start_date: values.startDate,
  };

  const { data, error } = await supabase
    .from("marketing_campaigns")
    .insert(payload)
    .select(
      "id, campaign_code, name, channel, objective, status, budget, spend, impressions, clicks, conversions, roas, start_date",
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `Campaign code "${values.campaignCode}" already exists.`,
      };
    }
    if (error.code === "42501") {
      return {
        ok: false,
        error: "Supabase RLS blocked this insert. Update your marketing_campaigns policies to allow public access.",
      };
    }
    return {
      ok: false,
      error: error.message || "Failed to save campaign to Supabase.",
    };
  }

  const validatedRow = dbCampaignRowSchema.safeParse(data);
  if (!validatedRow.success) {
    return {
      ok: false,
      error: "Saved campaign returned an unexpected shape from Supabase.",
    };
  }

  revalidatePath("/dashboard/marketing");

  return {
    ok: true,
    campaign: mapDbCampaignToRow(validatedRow.data),
  };
}
