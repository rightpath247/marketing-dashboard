import { DollarSign, Megaphone, Target, TrendingDown, TrendingUp, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import type { CampaignRow } from "./campaigns-table/schema";
import { formatCompactNumber, formatCurrency, getMarketingSummary } from "./marketing-metrics";

export function MarketingKpiCards({ campaigns }: { campaigns: CampaignRow[] }) {
  const summary = getMarketingSummary(campaigns);
  const hasSpend = summary.totalSpend > 0;
  const isProfitableRoas = summary.blendedRoas >= 2;

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs md:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>
            <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
              <DollarSign className="size-4" />
            </div>
          </CardTitle>
          <CardDescription>Total Ad Spend</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
              {formatCurrency(summary.totalSpend)}
            </div>
            <Badge variant="secondary" className="tabular-nums">
              {summary.budgetUtilization.toFixed(0)}% of budget
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {summary.activeCount} active across {summary.channelCount} channel{summary.channelCount === 1 ? "" : "s"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
              <Megaphone className="size-4" />
            </div>
          </CardTitle>
          <CardDescription>Attributed Revenue</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
              {formatCurrency(summary.attributedRevenue)}
            </div>
            <Badge variant={hasSpend && !isProfitableRoas ? "destructive" : "default"} className="tabular-nums">
              {hasSpend && !isProfitableRoas ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
              {summary.blendedRoas.toFixed(2)}x ROAS
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Across {campaigns.length} tracked campaign{campaigns.length === 1 ? "" : "s"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
              <Users className="size-4" />
            </div>
          </CardTitle>
          <CardDescription>Qualified Conversions</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
              {summary.totalConversions.toLocaleString("en-US")}
            </div>
            <Badge variant="secondary" className="tabular-nums">
              {formatCurrency(summary.costPerConversion, 2)} CPA
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {formatCompactNumber(summary.totalClicks)} total clicks recorded
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <div className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg border">
              <Target className="size-4" />
            </div>
          </CardTitle>
          <CardDescription>Click-to-Conversion Rate</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-3xl leading-none font-medium tracking-tight tabular-nums">
              {summary.conversionRate.toFixed(2)}%
            </div>
            <Badge variant="outline" className="tabular-nums">
              {summary.ctr.toFixed(2)}% CTR
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {formatCompactNumber(summary.totalImpressions)} total impressions
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
