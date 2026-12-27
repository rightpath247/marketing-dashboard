"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";
import { differenceInCalendarDays, endOfToday, format, parseISO } from "date-fns";
import { CalendarClock, CheckCircle2, Megaphone, PauseCircle, PlayCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { DataTableFeatures } from "@/lib/data-table-features";

import { formatCompactNumber, formatCurrency } from "../marketing-metrics";
import type { CampaignRow, CampaignStatus } from "./schema";

function statusIcon(status: CampaignStatus) {
  switch (status) {
    case "Active":
      return <PlayCircle className="text-green-600 dark:text-green-400" />;
    case "Paused":
      return <PauseCircle className="text-amber-600 dark:text-amber-400" />;
    case "Scheduled":
      return <CalendarClock className="text-blue-600 dark:text-blue-400" />;
    case "Completed":
      return <CheckCircle2 className="text-muted-foreground" />;
  }
}

export const campaignColumns: ColumnDef<DataTableFeatures, CampaignRow>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Subscribe
          source={table.atoms.rowSelection}
          selector={() =>
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected() && "indeterminate")
          }
        >
          {(checked) => (
            <Checkbox
              checked={checked}
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all campaigns on this page"
            />
          )}
        </Subscribe>
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Subscribe source={row.table.atoms.rowSelection} selector={(selection) => Boolean(selection?.[row.id])}>
          {(checked) => (
            <Checkbox
              checked={checked}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label={`Select ${row.original.name}`}
            />
          )}
        </Subscribe>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Campaign",
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <span className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md border">
          <Megaphone className="text-muted-foreground size-4" />
        </span>
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate text-sm leading-none font-medium">{row.original.name}</span>
          <span className="text-muted-foreground truncate text-xs leading-none">
            {row.original.campaignCode} · {row.original.objective}
          </span>
        </div>
      </div>
    ),
    enableHiding: false,
  },
  {
    id: "search",
    accessorFn: (row) => `${row.campaignCode} ${row.name} ${row.channel} ${row.objective}`,
    filterFn: "includesString",
    enableHiding: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    filterFn: "equalsString",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-muted-foreground px-1.5">
        {statusIcon(row.original.status)}
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "channel",
    header: "Channel",
    filterFn: "equalsString",
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-normal">
        {row.original.channel}
      </Badge>
    ),
  },
  {
    accessorKey: "spend",
    header: "Spend",
    cell: ({ row }) => {
      const utilization = row.original.budget > 0 ? Math.round((row.original.spend / row.original.budget) * 100) : 0;
      return (
        <div className="grid gap-0.5 tabular-nums">
          <span className="text-sm font-medium">{formatCurrency(row.original.spend)}</span>
          <span className="text-muted-foreground text-xs">
            {utilization}% of {formatCurrency(row.original.budget)}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "conversions",
    header: "Conversions",
    cell: ({ row }) => {
      const ctr = row.original.impressions > 0 ? (row.original.clicks / row.original.impressions) * 100 : 0;
      return (
        <div className="grid gap-0.5 tabular-nums">
          <span className="text-sm font-medium">{row.original.conversions.toLocaleString("en-US")}</span>
          <span className="text-muted-foreground text-xs">
            {formatCompactNumber(row.original.clicks)} clicks · {ctr.toFixed(1)}% CTR
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "roas",
    header: "ROAS",
    cell: ({ row }) => (
      <span className="text-sm font-medium tabular-nums">{row.original.roas.toFixed(1)}x</span>
    ),
  },
  {
    id: "dateWindow",
    accessorFn: (row) => {
      const daysSinceStart = differenceInCalendarDays(endOfToday(), parseISO(row.startDate));

      if (daysSinceStart <= 30) return ["30", "90"];
      if (daysSinceStart <= 90) return ["90"];
      return [];
    },
    filterFn: "arrIncludes",
    enableHiding: true,
  },
  {
    accessorKey: "startDate",
    header: "Launched",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm tabular-nums">
        {format(parseISO(row.original.startDate), "MMM d, yyyy")}
      </span>
    ),
  },
];
