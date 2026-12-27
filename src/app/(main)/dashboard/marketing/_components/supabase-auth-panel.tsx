"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { AlertCircle, Database, Loader2, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface SupabaseAuthPanelProps {
  isConfigured: boolean;
  userEmail: string | null;
  fetchError: string | null;
}

export function SupabaseAuthPanel({ isConfigured, userEmail, fetchError }: SupabaseAuthPanelProps) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pending, setPending] = React.useState(false);

  if (!isConfigured) {
    return (
      <Alert>
        <Database className="size-4" />
        <AlertTitle>Connect Supabase to load live marketing campaigns</AlertTitle>
        <AlertDescription>
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
          <code>.env.local</code>, then restart the dev server to fetch and save records in{" "}
          <code>public.marketing_campaigns</code>.
        </AlertDescription>
      </Alert>
    );
  }

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error("Sign-in failed", { description: error.message });
          return;
        }
        toast.success("Signed in to Supabase");
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
          toast.error("Sign-up failed", { description: error.message });
          return;
        }
        if (data.session) {
          toast.success("Account created and signed in");
        } else {
          toast.success("Check your email to confirm your account");
        }
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function handleSignOut() {
    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error("Could not sign out", { description: error.message });
        return;
      }
      toast.success("Signed out");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (!userEmail) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="size-4" />
            Sign in to view your Supabase campaigns
          </CardTitle>
          <CardDescription>
            Row Level Security is active on <code>public.marketing_campaigns</code>, so each user only sees and creates
            their own records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuthSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="supabase-auth-email">Email</Label>
              <Input
                id="supabase-auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="supabase-auth-password">Password</Label>
              <Input
                id="supabase-auth-password"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="size-3.5 animate-spin" /> : <LogIn className="size-3.5" />}
                {mode === "signin" ? "Sign In" : "Create Account"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMode((prev) => (prev === "signin" ? "signup" : "signin"))}
              >
                {mode === "signin" ? "Need an account?" : "Have an account?"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {fetchError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to load campaigns from Supabase</AlertTitle>
          <AlertDescription>{fetchError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs">
        <span className="text-muted-foreground">
          Connected to Supabase as <span className="text-foreground font-medium">{userEmail}</span> (RLS active)
        </span>
        <Button type="button" variant="ghost" size="xs" onClick={handleSignOut} disabled={pending}>
          <LogOut className="size-3" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
