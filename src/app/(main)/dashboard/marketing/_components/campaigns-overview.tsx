"use client";

import * as React from "react";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { AddCampaignDialog } from "./add-campaign-dialog";
import type { CampaignRow } from "./campaigns-table/schema";
import { CampaignsTable, type CampaignsTableHandle } from "./campaigns-table/table";

function suggestNextCampaignCode(campaigns: CampaignRow[]): string {
  const maxNumber = campaigns.reduce((max, item) => {
    const match = /(\d+)$/.exec(item.campaignCode);
    if (!match) return max;
    const parsed = Number(match[1]);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 500);

  return `CMP-${maxNumber + 1}`;
}

interface CampaignsOverviewProps {
  campaigns: CampaignRow[];
  canCreate: boolean;
}

export function CampaignsOverview({ campaigns, canCreate }: CampaignsOverviewProps) {
  const tableRef = React.useRef<CampaignsTableHandle>(null);
  const activeCount = campaigns.filter((item) => item.status === "Active").length;
  const nextSuggestedCode = React.useMemo(() => suggestNextCampaignCode(campaigns), [campaigns]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="leading-none">
          {campaigns.length} Campaigns ({activeCount} Active)
        </CardTitle>
        <CardDescription>
          Live campaign records fetched from Supabase with spend pacing, conversions, and ROAS.
        </CardDescription>
        <CardAction className="flex flex-wrap items-center gap-2">
          <AddCampaignDialog disabled={!canCreate} nextSuggestedCode={nextSuggestedCode} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => tableRef.current?.exportCsv()}
            disabled={campaigns.length === 0}
          >
            <Download className="size-3.5" />
            Export CSV
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="pt-0">
        <CampaignsTable ref={tableRef} data={campaigns} />
      </CardContent>
    </Card>
  );
}
