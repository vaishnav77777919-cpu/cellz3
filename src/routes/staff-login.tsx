import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { CellZLogo } from "@/components/sellmyphone/cellz-logo";
import { supabase } from "@/integrations/supabase/client";
import { getStaffSession } from "@/lib/staff.functions";
import { staffEmail, staffUsernameSchema } from "@/lib/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/staff-login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; reason?: "suspended" } => ({
    ...(typeof search["redirect"] === "string" && search["redirect"].startsWith("/staff/")
      ? { redirect: search["redirect"] }
      : {}),
    ...(search["reason"] === "suspended" ? { reason: "suspended" as const } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Staff Sign In — CellZ" },
      { name: "description", content: "Secure CellZ Master Admin and vendor access." },
      { property: "og:title", content: "CellZ Staff Sign In" },
      { property: "og:description", content: "Restricted access for CellZ operations staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StaffLogin,
});

function StaffLogin() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    search.reason === "suspended"
      ? "This vendor account is suspended. Contact the Master Admin."
      : "",
  );

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!active || !data.user) return;
      try {
        const staff = await getStaffSession();
        if (staff.vendorStatus !== "suspended")
          await navigate({
            to: staff.role === "admin" ? "/staff/admin" : "/staff/vendor",
            replace: true,
          });
      } catch {
        await supabase.auth.signOut();
      }
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const parsed = staffUsernameSchema.safeParse(username);
    if (!parsed.success) {
      setError("Enter a valid staff username.");
      return;
    }
    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: staffEmail(parsed.data),
        password,
      });
      if (signInError) throw new Error("Username or password is incorrect.");
      const staff = await getStaffSession();
      if (staff.vendorStatus === "suspended") {
        await supabase.auth.signOut();
        throw new Error("This vendor account is suspended. Contact the Master Admin.");
      }
      if (search.redirect) await navigate({ href: search.redirect, replace: true });
      else await navigate({ to: staff.role === "admin" ? "/staff/admin" : "/staff/vendor" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="staff-login-page">
      <section className="staff-login-card" aria-labelledby="staff-login-title">
        <div className="staff-login-brand">
          <CellZLogo />
        </div>
        <div className="staff-login-icon">
          <LockKeyhole />
        </div>
        <p className="section-kicker">Restricted operations access</p>
        <h1 id="staff-login-title">Staff sign in</h1>
        <p>Master Admin and vendor accounts use a username and password.</p>
        <form onSubmit={submit} className="staff-login-form">
          <div>
            <Label htmlFor="staff-username">Username</Label>
            <Input
              id="staff-username"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="staff-password">Password</Label>
            <Input
              id="staff-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error && (
            <p role="alert" className="staff-form-error">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            <ShieldCheck /> {busy ? "Signing in…" : "Sign in securely"}
          </Button>
        </form>
        <p className="staff-login-help">
          No public registration. Vendor passwords are reset by the Master Admin.
        </p>
      </section>
    </main>
  );
}
