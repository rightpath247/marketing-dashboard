import z from "zod";

export const campaignChannels = ["Paid Search", "Paid Social", "Email", "Organic SEO", "Partner"] as const;
export const campaignStatuses = ["Active", "Paused", "Scheduled", "Completed"] as const;
export const campaignObjectives = ["Lead Gen", "Product Launch", "Retargeting", "Brand Awareness"] as const;

export const dbCampaignRowSchema = z.object({
  id: z.string(),
  campaign_code: z.string(),
  name: z.string(),
  channel: z.enum(campaignChannels),
  objective: z.enum(campaignObjectives),
  status: z.enum(campaignStatuses),
  budget: z.coerce.number(),
  spend: z.coerce.number(),
  impressions: z.coerce.number(),
  clicks: z.coerce.number(),
  conversions: z.coerce.number(),
  roas: z.coerce.number(),
  start_date: z.string(),
});

export const campaignSchema = z.object({
  id: z.string(),
  campaignCode: z.string(),
  name: z.string(),
  channel: z.enum(campaignChannels),
  objective: z.enum(campaignObjectives),
  status: z.enum(campaignStatuses),
  budget: z.number(),
  spend: z.number(),
  impressions: z.number(),
  clicks: z.number(),
  conversions: z.number(),
  roas: z.number(),
  startDate: z.string(),
});

export const createCampaignInputSchema = z.object({
  campaignCode: z.string().trim().min(2, "Campaign code is required").max(32),
  name: z.string().trim().min(2, "Campaign name is required").max(120),
  channel: z.enum(campaignChannels),
  objective: z.enum(campaignObjectives),
  status: z.enum(campaignStatuses),
  budget: z.coerce.number().min(0, "Budget must be 0 or greater"),
  spend: z.coerce.number().min(0, "Spend must be 0 or greater"),
  impressions: z.coerce.number().int().min(0, "Impressions must be 0 or greater"),
  clicks: z.coerce.number().int().min(0, "Clicks must be 0 or greater"),
  conversions: z.coerce.number().int().min(0, "Conversions must be 0 or greater"),
  roas: z.coerce.number().min(0, "ROAS must be 0 or greater"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD"),
});

export type DbCampaignRow = z.infer<typeof dbCampaignRowSchema>;
export type CampaignRow = z.infer<typeof campaignSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignInputSchema>;
export type CampaignChannel = (typeof campaignChannels)[number];
export type CampaignStatus = (typeof campaignStatuses)[number];
export type CampaignObjective = (typeof campaignObjectives)[number];

export function mapDbCampaignToRow(row: DbCampaignRow): CampaignRow {
  return {
    id: row.id,
    campaignCode: row.campaign_code,
    name: row.name,
    channel: row.channel,
    objective: row.objective,
    status: row.status,
    budget: row.budget,
    spend: row.spend,
    impressions: row.impressions,
    clicks: row.clicks,
    conversions: row.conversions,
    roas: row.roas,
    startDate: row.start_date,
  };
}
