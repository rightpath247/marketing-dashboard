"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Loader2, Plus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { createCampaignAction } from "../_actions/campaigns";
import {
  campaignChannels,
  campaignObjectives,
  campaignStatuses,
  createCampaignInputSchema,
} from "./campaigns-table/schema";

type CampaignFormInput = z.input<typeof createCampaignInputSchema>;
type CampaignFormValues = z.output<typeof createCampaignInputSchema>;

interface AddCampaignDialogProps {
  disabled?: boolean;
  nextSuggestedCode: string;
}

export function AddCampaignDialog({ disabled = false, nextSuggestedCode }: AddCampaignDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  const defaultValues = React.useMemo<CampaignFormInput>(
    () => ({
      campaignCode: nextSuggestedCode,
      name: "",
      channel: "Paid Search",
      objective: "Lead Gen",
      status: "Active",
      budget: 5000,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      roas: 0,
      startDate: format(new Date(), "yyyy-MM-dd"),
    }),
    [nextSuggestedCode],
  );

  const form = useForm<CampaignFormInput, unknown, CampaignFormValues>({
    resolver: zodResolver(createCampaignInputSchema),
    defaultValues,
  });

  React.useEffect(() => {
    if (open) {
      form.reset(defaultValues);
    }
  }, [open, defaultValues, form]);

  async function onSubmit(values: CampaignFormValues) {
    const result = await createCampaignAction(values);
    if (!result.ok) {
      toast.error("Could not create campaign", {
        description: result.error,
      });
      return;
    }

    toast.success("Campaign saved to Supabase", {
      description: `${result.campaign.campaignCode} — ${result.campaign.name}`,
    });
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled} title={disabled ? "Sign in to Supabase to add campaigns" : undefined}>
          <Plus className="size-3.5" />
          Add New
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add New Campaign</DialogTitle>
          <DialogDescription>
            Create a new marketing campaign record. Data is saved directly to your Supabase table with RLS enabled.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Controller
                control={form.control}
                name="campaignCode"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-code">Code</FieldLabel>
                    <Input {...field} id="campaign-code" placeholder="CMP-506" aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5 sm:col-span-2" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-name">Campaign Name</FieldLabel>
                    <Input
                      {...field}
                      id="campaign-name"
                      placeholder="Q1 Demand Gen Search"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Controller
                control={form.control}
                name="channel"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-channel">Channel</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="campaign-channel" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {campaignChannels.map((channel) => (
                          <SelectItem key={channel} value={channel}>
                            {channel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="objective"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-objective">Objective</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="campaign-objective" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {campaignObjectives.map((objective) => (
                          <SelectItem key={objective} value={objective}>
                            {objective}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-status">Status</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="campaign-status" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {campaignStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Controller
                control={form.control}
                name="budget"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-budget">Budget ($)</FieldLabel>
                    <Input
                      id="campaign-budget"
                      type="number"
                      min={0}
                      step="0.01"
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="spend"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-spend">Spend ($)</FieldLabel>
                    <Input
                      id="campaign-spend"
                      type="number"
                      min={0}
                      step="0.01"
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="roas"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-roas">ROAS (x)</FieldLabel>
                    <Input
                      id="campaign-roas"
                      type="number"
                      min={0}
                      step="0.01"
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <Controller
                control={form.control}
                name="impressions"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-impressions">Impressions</FieldLabel>
                    <Input
                      id="campaign-impressions"
                      type="number"
                      min={0}
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="clicks"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-clicks">Clicks</FieldLabel>
                    <Input
                      id="campaign-clicks"
                      type="number"
                      min={0}
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="conversions"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-conversions">Conversions</FieldLabel>
                    <Input
                      id="campaign-conversions"
                      type="number"
                      min={0}
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="campaign-start-date">Launch Date</FieldLabel>
                    <Input {...field} id="campaign-start-date" type="date" aria-invalid={fieldState.invalid} />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Save Campaign
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
