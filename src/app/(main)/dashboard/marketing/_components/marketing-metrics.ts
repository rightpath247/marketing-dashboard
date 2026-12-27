import { differenceInCalendarDays, endOfToday, parseISO } from "date-fns";

import type { CampaignChannel, CampaignRow } from "./campaigns-table/schema";

export type PerformancePeriod = "7d" | "30d" | "90d" | "all";
export type ChannelFilter = "all" | CampaignChannel;

export interface MarketingSummary {
  totalSpend: number;
  totalBudget: number;
  attributedRevenue: number;
  totalConversions: number;
  totalClicks: number;
  totalImpressions: number;
  blendedRoas: number;
  conversionRate: number;
  ctr: number;
  costPerConversion: number;
  budgetUtilization: number;
  activeCount: number;
  channelCount: number;
}

export interface ChannelSummary {
  channel: CampaignChannel;
  spend: number;
  revenue: number;
  conversions: number;
  clicks: number;
  impressions: number;
  roas: number;
  spendLabel: string;
  revenueLabel: string;
  roasLabel: string;
  conversionsLabel: string;
}

export interface DailyPerformancePoint {
  date: string;
  revenue: number;
  spend: number;
  conversions: number;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return `${Math.round(value)}`;
}

export function formatCurrency(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
  }).format(value);
}

/** Computes top-level KPI summary metrics dynamically from live campaign records. */
export function getMarketingSummary(campaigns: CampaignRow[]): MarketingSummary {
  const totalSpend = campaigns.reduce((sum, item) => sum + item.spend, 0);
  const totalBudget = campaigns.reduce((sum, item) => sum + item.budget, 0);
  const attributedRevenue = campaigns.reduce((sum, item) => sum + Math.round(item.spend * item.roas), 0);
  const totalConversions = campaigns.reduce((sum, item) => sum + item.conversions, 0);
  const totalClicks = campaigns.reduce((sum, item) => sum + item.clicks, 0);
  const totalImpressions = campaigns.reduce((sum, item) => sum + item.impressions, 0);

  return {
    totalSpend,
    totalBudget,
    attributedRevenue,
    totalConversions,
    totalClicks,
    totalImpressions,
    blendedRoas: totalSpend > 0 ? attributedRevenue / totalSpend : 0,
    conversionRate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
    ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
    costPerConversion: totalConversions > 0 ? totalSpend / totalConversions : 0,
    budgetUtilization: totalBudget > 0 ? Math.min(100, (totalSpend / totalBudget) * 100) : 0,
    activeCount: campaigns.filter((item) => item.status === "Active").length,
    channelCount: new Set(campaigns.map((item) => item.channel)).size,
  };
}

/** Aggregates spend, attributed revenue, leads, and ROAS grouped by marketing channel. */
export function getChannelSummaries(campaigns: CampaignRow[]): ChannelSummary[] {
  const byChannel = new Map<
    CampaignChannel,
    { spend: number; revenue: number; conversions: number; clicks: number; impressions: number }
  >();

  for (const campaign of campaigns) {
    const existing = byChannel.get(campaign.channel) ?? {
      spend: 0,
      revenue: 0,
      conversions: 0,
      clicks: 0,
      impressions: 0,
    };
    existing.spend += campaign.spend;
    existing.revenue += Math.round(campaign.spend * campaign.roas);
    existing.conversions += campaign.conversions;
    existing.clicks += campaign.clicks;
    existing.impressions += campaign.impressions;
    byChannel.set(campaign.channel, existing);
  }

  return Array.from(byChannel.entries())
    .map(([channel, totals]) => {
      const roas = totals.spend > 0 ? Number((totals.revenue / totals.spend).toFixed(2)) : 0;
      return {
        channel,
        ...totals,
        roas,
        spendLabel: `$${formatCompactNumber(totals.spend)}`,
        revenueLabel: `$${formatCompactNumber(totals.revenue)}`,
        roasLabel: `${roas.toFixed(1)}x`,
        conversionsLabel: totals.conversions.toLocaleString("en-US"),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

/** Groups live campaign records chronologically by startDate for the performance chart. */
export function getPerformanceSeries(
  campaigns: CampaignRow[],
  period: PerformancePeriod,
  channel: ChannelFilter,
): DailyPerformancePoint[] {
  const today = endOfToday();
  const maxDays = period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : null;

  const filtered = campaigns.filter((campaign) => {
    if (channel !== "all" && campaign.channel !== channel) {
      return false;
    }
    if (maxDays === null) {
      return true;
    }
    const ageDays = differenceInCalendarDays(today, parseISO(campaign.startDate));
    return ageDays <= maxDays;
  });

  const byDate = new Map<string, DailyPerformancePoint>();

  for (const campaign of filtered) {
    const existing = byDate.get(campaign.startDate) ?? {
      date: campaign.startDate,
      revenue: 0,
      spend: 0,
      conversions: 0,
    };
    existing.spend += Math.round(campaign.spend);
    existing.revenue += Math.round(campaign.spend * campaign.roas);
    existing.conversions += campaign.conversions;
    byDate.set(campaign.startDate, existing);
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}
