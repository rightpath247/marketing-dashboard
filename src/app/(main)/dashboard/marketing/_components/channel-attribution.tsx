"use client";

import * as React from "react";

import { Bar, BarChart, CartesianGrid, LabelList, type LabelProps, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { CampaignRow } from "./campaigns-table/schema";
import { type ChannelSummary, getChannelSummaries } from "./marketing-metrics";

const chartConfig = {
  revenue: {
    label: "Attributed Revenue",
    color: "var(--chart-1)",
  },
  roas: {
    label: "ROAS",
    color: "var(--chart-2)",
  },
  conversions: {
    label: "Conversions",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

function renderValueLabel(props: LabelProps) {
  const { height, value, y } = props;

  return (
    <text
      className="fill-foreground tabular-nums"
      dominantBaseline="middle"
      dx={-6}
      fontSize={13}
      textAnchor="end"
      x="100%"
      y={Number(y) + Number(height) / 2}
    >
      {value}
    </text>
  );
}

interface ChannelBarChartProps {
  data: ChannelSummary[];
  dataKey: "revenue" | "roas" | "conversions";
  labelKey: "revenueLabel" | "roasLabel" | "conversionsLabel";
}

function ChannelBarChart({ data, dataKey, labelKey }: ChannelBarChartProps) {
  if (data.length === 0) {
    return (
      <div className="border-border text-muted-foreground flex h-64 items-center justify-center rounded-lg border border-dashed text-sm">
        Add campaigns to view channel attribution.
      </div>
    );
  }

  const sorted = [...data].sort((a, b) => b[dataKey] - a[dataKey]);

  return (
    <ChartContainer config={chartConfig} className="h-64 w-full">
      <BarChart
        accessibilityLayer
        data={sorted}
        layout="vertical"
        margin={{
          left: 0,
          right: 52,
        }}
      >
        <CartesianGrid horizontal={false} vertical={false} />
        <YAxis dataKey="channel" hide tickLine={false} tickMargin={10} type="category" />
        <XAxis dataKey={dataKey} hide type="number" />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <Bar barSize={36} dataKey={dataKey} fill={`var(--color-${dataKey})`} fillOpacity={0.55} radius={8}>
          <LabelList className="fill-foreground" dataKey="channel" fontSize={13} offset={12} position="insideLeft" />
          <LabelList content={renderValueLabel} dataKey={labelKey} />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

export function ChannelAttribution({ campaigns }: { campaigns: CampaignRow[] }) {
  const channelSummaries = React.useMemo(() => getChannelSummaries(campaigns), [campaigns]);

  return (
    <Card className="h-full gap-2">
      <CardHeader>
        <CardTitle className="leading-none">Channel Attribution</CardTitle>
        <CardDescription>Compare revenue, return on ad spend, and conversion volume by channel.</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
        <Tabs defaultValue="revenue" className="flex flex-col gap-3">
          <TabsList className="w-full justify-start border-b px-4" variant="line">
            <TabsTrigger className="flex-none font-normal" value="revenue">
              Revenue
            </TabsTrigger>
            <TabsTrigger className="flex-none font-normal" value="roas">
              ROAS
            </TabsTrigger>
            <TabsTrigger className="flex-none font-normal" value="conversions">
              Conversions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="revenue" className="px-4">
            <ChannelBarChart data={channelSummaries} dataKey="revenue" labelKey="revenueLabel" />
          </TabsContent>

          <TabsContent value="roas" className="px-4">
            <ChannelBarChart data={channelSummaries} dataKey="roas" labelKey="roasLabel" />
          </TabsContent>

          <TabsContent value="conversions" className="px-4">
            <ChannelBarChart data={channelSummaries} dataKey="conversions" labelKey="conversionsLabel" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
