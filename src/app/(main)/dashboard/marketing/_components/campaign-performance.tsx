"use client";

import * as React from "react";

import { format, parseISO } from "date-fns";
import { Download } from "lucide-react";
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { type CampaignRow, campaignChannels } from "./campaigns-table/schema";
import { type ChannelFilter, type PerformancePeriod, getPerformanceSeries } from "./marketing-metrics";

const chartConfig = {
  revenue: {
    label: "Attributed Revenue ($)",
    color: "var(--chart-1)",
  },
  spend: {
    label: "Ad Spend ($)",
    color: "var(--chart-2)",
  },
  conversions: {
    label: "Conversions",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const periodLabels: Record<PerformancePeriod, string> = {
  all: "All dates",
  "90d": "Last 90 days",
  "30d": "Last 30 days",
  "7d": "Last 7 days",
};

export function CampaignPerformance({ campaigns }: { campaigns: CampaignRow[] }) {
  const [period, setPeriod] = React.useState<PerformancePeriod>("all");
  const [channel, setChannel] = React.useState<ChannelFilter>("all");

  const chartData = React.useMemo(
    () => getPerformanceSeries(campaigns, period, channel),
    [campaigns, period, channel],
  );

  function handleExportCsv() {
    const header = "date,attributed_revenue_usd,ad_spend_usd,conversions";
    const rows = chartData.map((row) => `${row.date},${row.revenue},${row.spend},${row.conversions}`);
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `marketing-performance-${period}-${channel.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="leading-none">Campaign Performance</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Live attributed revenue, ad spend, and conversions grouped by launch date ({periodLabels[period].toLowerCase()})
          </span>
          <span className="@[540px]/card:hidden">{periodLabels[period]}</span>
        </CardDescription>
        <CardAction className="flex flex-wrap items-center gap-2">
          <Select value={period} onValueChange={(value) => setPeriod(value as PerformancePeriod)}>
            <SelectTrigger size="sm" className="w-32" aria-label="Select time period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Period</SelectLabel>
                <SelectItem value="all">All dates</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={channel} onValueChange={(value) => setChannel(value as ChannelFilter)}>
            <SelectTrigger size="sm" className="w-36" aria-label="Filter by marketing channel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Channel</SelectLabel>
                <SelectItem value="all">All channels</SelectItem>
                {campaignChannels.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={chartData.length === 0}>
            <Download className="size-3.5" />
            Export CSV
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        {chartData.length === 0 ? (
          <div className="border-border text-muted-foreground flex h-80 items-center justify-center rounded-lg border border-dashed text-sm">
            No campaign records found for the selected period and channel.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
            <ComposedChart data={chartData} margin={{ top: 0 }}>
              <defs>
                <linearGradient id="fillMarketingRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.36} />
                  <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeOpacity={0.5} />

              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                tickFormatter={(value) =>
                  parseISO(value).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                }
              />
              <YAxis yAxisId="currency" hide domain={[0, "dataMax + 1000"]} />
              <YAxis yAxisId="conversions" orientation="right" hide domain={[0, "dataMax + 20"]} />

              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    className="w-56"
                    indicator="line"
                    labelFormatter={(value) => format(parseISO(value), "d MMMM yyyy")}
                  />
                }
              />
              <ChartLegend verticalAlign="top" content={<ChartLegendContent className="mb-5 justify-end" />} />

              <Area
                yAxisId="currency"
                dataKey="revenue"
                type="monotone"
                fill="url(#fillMarketingRevenue)"
                stroke="var(--color-revenue)"
                strokeWidth={1.75}
                dot={{ r: 3 }}
                fillOpacity={1}
              />
              <Line
                yAxisId="currency"
                dataKey="spend"
                type="monotone"
                stroke="var(--color-spend)"
                strokeWidth={1.75}
                dot={{ r: 3 }}
              />
              <Line
                yAxisId="conversions"
                dataKey="conversions"
                type="monotone"
                stroke="var(--color-conversions)"
                strokeWidth={1.75}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
