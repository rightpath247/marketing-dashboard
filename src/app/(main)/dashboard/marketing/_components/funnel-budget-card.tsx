import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import type { CampaignRow } from "./campaigns-table/schema";
import { formatCompactNumber, formatCurrency, getMarketingSummary } from "./marketing-metrics";

interface FunnelStage {
  label: string;
  count: number;
  widthPercent: number;
  stepRate?: string;
}

export function FunnelBudgetCard({ campaigns }: { campaigns: CampaignRow[] }) {
  const summary = getMarketingSummary(campaigns);
  const impressions = summary.totalImpressions;
  const clicks = summary.totalClicks;
  const conversions = summary.totalConversions;
  const pacingPercent = Math.round(summary.budgetUtilization);

  const stages: FunnelStage[] = [
    {
      label: "Ad Impressions",
      count: impressions,
      widthPercent: impressions > 0 ? 100 : 0,
    },
    {
      label: "Link Clicks",
      count: clicks,
      widthPercent: impressions > 0 ? Math.max(12, Math.min(100, Math.round((clicks / impressions) * 100 * 6))) : 0,
      stepRate: `${summary.ctr.toFixed(2)}% CTR`,
    },
    {
      label: "Qualified Conversions",
      count: conversions,
      widthPercent: clicks > 0 ? Math.max(8, Math.min(100, Math.round((conversions / clicks) * 100 * 4))) : 0,
      stepRate: `${summary.conversionRate.toFixed(2)}% CVR`,
    },
  ];

  return (
    <Card className="h-full justify-between">
      <CardHeader>
        <CardTitle className="leading-none">Conversion Funnel & Budget</CardTitle>
        <CardDescription>Live conversion progression and overall campaign budget pacing.</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        <div className="space-y-4">
          {stages.map((stage) => (
            <div key={stage.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium">{stage.label}</span>
                <div className="flex items-center gap-2 tabular-nums">
                  {stage.stepRate ? (
                    <Badge variant="secondary" className="text-muted-foreground font-normal">
                      {stage.stepRate}
                    </Badge>
                  ) : null}
                  <span className="font-medium">{formatCompactNumber(stage.count)}</span>
                </div>
              </div>
              <Progress value={stage.widthPercent} className="h-2" />
            </div>
          ))}
        </div>

        <div className="bg-muted/40 space-y-2 rounded-lg border p-3.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-medium">Total Budget Pacing</span>
            <span className="font-medium tabular-nums">{pacingPercent}% utilized</span>
          </div>
          <Progress value={pacingPercent} className="h-2" />
          <div className="text-muted-foreground flex items-center justify-between text-xs tabular-nums">
            <span>Spent: {formatCurrency(summary.totalSpend)}</span>
            <span>Allocated: {formatCurrency(summary.totalBudget)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
