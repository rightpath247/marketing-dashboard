import type { Metadata } from "next";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import { CampaignPerformance } from "./_components/campaign-performance";
import { CampaignsOverview } from "./_components/campaigns-overview";
import { type CampaignRow, dbCampaignRowSchema, mapDbCampaignToRow } from "./_components/campaigns-table/schema";
import { ChannelAttribution } from "./_components/channel-attribution";
import { FunnelBudgetCard } from "./_components/funnel-budget-card";
import { MarketingKpiCards } from "./_components/marketing-kpi-cards";
import { SupabaseAuthPanel } from "./_components/supabase-auth-panel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Marketing Dashboard",
  description:
    "Monitor live marketing spend, attributed revenue, channel ROAS, conversion funnels, and campaign performance from Supabase.",
  alternates: {
    canonical: "/dashboard/marketing",
  },
};

interface DashboardDataResult {
  campaigns: CampaignRow[];
  isConfigured: boolean;
  userEmail: string | null;
  fetchError: string | null;
}

async function fetchMarketingDashboardData(): Promise<DashboardDataResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      campaigns: [],
      isConfigured: false,
      userEmail: null,
      fetchError: null,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      campaigns: [],
      isConfigured: true,
      userEmail: null,
      fetchError: null,
    };
  }

  const { data, error } = await supabase
    .from("marketing_campaigns")
    .select("id, campaign_code, name, channel, objective, status, budget, spend, impressions, clicks, conversions, roas, start_date")
    .order("start_date", { ascending: false });

  if (error) {
    return {
      campaigns: [],
      isConfigured: true,
      userEmail: user.email ?? "Signed-in user",
      fetchError: error.message,
    };
  }

  const parsed = dbCampaignRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    return {
      campaigns: [],
      isConfigured: true,
      userEmail: user.email ?? "Signed-in user",
      fetchError: "Database rows did not match the expected marketing_campaigns schema.",
    };
  }

  return {
    campaigns: parsed.data.map(mapDbCampaignToRow),
    isConfigured: true,
    userEmail: user.email ?? "Signed-in user",
    fetchError: null,
  };
}

export default async function Page() {
  const { campaigns, isConfigured, userEmail, fetchError } = await fetchMarketingDashboardData();
  const canCreate = isConfigured && userEmail !== null;

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Marketing Overview</h1>
        <p className="text-muted-foreground text-sm">
          Track live ad spend pacing, attributed revenue, channel efficiency, and campaign conversions.
        </p>
      </div>

      <SupabaseAuthPanel isConfigured={isConfigured} userEmail={userEmail} fetchError={fetchError} />

      <MarketingKpiCards campaigns={campaigns} />
      <CampaignPerformance campaigns={campaigns} />

      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ChannelAttribution campaigns={campaigns} />
        </div>
        <div className="xl:col-span-5">
          <FunnelBudgetCard campaigns={campaigns} />
        </div>
      </div>

      <CampaignsOverview campaigns={campaigns} canCreate={canCreate} />
    </div>
  );
}
