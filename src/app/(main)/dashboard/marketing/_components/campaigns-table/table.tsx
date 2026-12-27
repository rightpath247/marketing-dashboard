"use client";

import * as React from "react";

import {
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Layers,
  Radio,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dataTableFeatures } from "@/lib/data-table-features";

import { campaignColumns } from "./columns";
import { type CampaignRow, campaignChannels, campaignStatuses } from "./schema";

export interface CampaignsTableHandle {
  exportCsv: () => void;
}

const statusOptions = [
  { value: "all", label: "All statuses" },
  ...campaignStatuses.map((status) => ({ value: status, label: status })),
] as const;

const channelOptions = [
  { value: "all", label: "All channels" },
  ...campaignChannels.map((channel) => ({ value: channel, label: channel })),
] as const;

const dateWindowOptions = [
  { value: "all", label: "All time" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
] as const;

const sortOptions = [
  { value: "roas-desc", label: "Highest ROAS" },
  { value: "spend-desc", label: "Highest Spend" },
  { value: "conversions-desc", label: "Most Conversions" },
  { value: "newest", label: "Newest first" },
] as const;

const sortOptionState = {
  "roas-desc": [{ id: "roas", desc: true }],
  "spend-desc": [{ id: "spend", desc: true }],
  "conversions-desc": [{ id: "conversions", desc: true }],
  newest: [{ id: "startDate", desc: true }],
} satisfies Record<(typeof sortOptions)[number]["value"], SortingState>;

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  return str.includes(",") || str.includes('"') ? `"${str.replaceAll('"', '""')}"` : str;
}

export const CampaignsTable = React.forwardRef<CampaignsTableHandle, { data: CampaignRow[] }>(
  function CampaignsTable({ data }, ref) {
    const [rowSelection, setRowSelection] = React.useState({});
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [sorting, setSorting] = React.useState<SortingState>([{ id: "roas", desc: true }]);
    const [columnVisibility] = React.useState<ColumnVisibilityState>({
      search: false,
      dateWindow: false,
    });
    const [pagination, setPagination] = React.useState<PaginationState>({
      pageIndex: 0,
      pageSize: 10,
    });

    const table = useTable({
      features: dataTableFeatures,
      data,
      columns: campaignColumns,
      state: {
        rowSelection,
        columnFilters,
        sorting,
        columnVisibility,
        pagination,
      },
      getRowId: (row) => row.id,
      enableRowSelection: true,
      onRowSelectionChange: setRowSelection,
      onColumnFiltersChange: setColumnFilters,
      onSortingChange: setSorting,
      onPaginationChange: setPagination,
    });

    React.useImperativeHandle(ref, () => ({
      exportCsv: () => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        const rowsToExport = selectedRows.length > 0 ? selectedRows : table.getFilteredRowModel().rows;
        const header =
          "id,campaign_code,name,channel,objective,status,budget_usd,spend_usd,impressions,clicks,conversions,roas,start_date";
        const lines = rowsToExport.map(({ original: row }) =>
          [
            row.id,
            row.campaignCode,
            row.name,
            row.channel,
            row.objective,
            row.status,
            row.budget,
            row.spend,
            row.impressions,
            row.clicks,
            row.conversions,
            row.roas,
            row.startDate,
          ]
            .map(escapeCsvCell)
            .join(","),
        );
        const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "marketing-campaigns.csv";
        link.click();
        URL.revokeObjectURL(url);
      },
    }));

    const searchQuery = (table.getColumn("search")?.getFilterValue() as string | undefined) ?? "";
    const statusFilter = (table.getColumn("status")?.getFilterValue() as string | undefined) ?? "all";
    const channelFilter = (table.getColumn("channel")?.getFilterValue() as string | undefined) ?? "all";
    const dateWindowFilter = (table.getColumn("dateWindow")?.getFilterValue() as string | undefined) ?? "all";

    const sortValue = React.useMemo(() => {
      const currentSort = sorting[0];
      if (!currentSort) return "roas-desc";
      if (currentSort.id === "roas" && currentSort.desc) return "roas-desc";
      if (currentSort.id === "spend" && currentSort.desc) return "spend-desc";
      if (currentSort.id === "conversions" && currentSort.desc) return "conversions-desc";
      if (currentSort.id === "startDate" && currentSort.desc) return "newest";
      return "roas-desc";
    }, [sorting]);

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full lg:w-80">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                className="h-7 rounded-[min(var(--radius-md),12px)] pl-8"
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(event) => {
                  table.getColumn("search")?.setFilterValue(event.target.value || undefined);
                  table.setPageIndex(0);
                }}
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Radio />
                  {statusFilter === "all" ? "Status" : statusFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40" align="start">
                <DropdownMenuRadioGroup
                  value={statusFilter}
                  onValueChange={(value) => {
                    table.getColumn("status")?.setFilterValue(value === "all" ? undefined : value);
                    table.setPageIndex(0);
                  }}
                >
                  {statusOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Layers />
                  {channelFilter === "all" ? "Channel" : channelFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-44" align="start">
                <DropdownMenuRadioGroup
                  value={channelFilter}
                  onValueChange={(value) => {
                    table.getColumn("channel")?.setFilterValue(value === "all" ? undefined : value);
                    table.setPageIndex(0);
                  }}
                >
                  {channelOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <CalendarDays />
                  {dateWindowOptions.find((option) => option.value === dateWindowFilter)?.label ?? "Launch window"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40" align="end">
                <DropdownMenuRadioGroup
                  value={dateWindowFilter}
                  onValueChange={(value) => {
                    table.getColumn("dateWindow")?.setFilterValue(value === "all" ? undefined : value);
                    table.setPageIndex(0);
                  }}
                >
                  {dateWindowOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={sortValue}
                  onValueChange={(value) => {
                    table.setSorting(sortOptionState[value as keyof typeof sortOptionState] ?? sortOptionState["roas-desc"]);
                    table.setPageIndex(0);
                  }}
                >
                  {sortOptions.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/15">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan} className="h-11 p-3 font-medium">
                      {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={table.state.rowSelection[row.id] && "selected"}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="p-3 align-middle">
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={table.getVisibleLeafColumns().length} className="h-24 text-center">
                    No matching campaigns found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between px-1">
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} campaign(s)
            selected.
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="campaigns-rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                value={`${table.state.pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="campaigns-rows-per-page">
                  <SelectValue placeholder={table.state.pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectGroup>
                    {[10, 20, 30].map((pageSize) => (
                      <SelectItem key={pageSize} value={`${pageSize}`}>
                        {pageSize}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <ChevronsLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <ChevronsRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);
