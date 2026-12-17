import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { requestPortalAccess } from "@/lib/articles/articles.functions";
import { PORTAL_HEAD, PortalCard, portalButton, portalInput } from "@/components/articles/PortalShell";

export const Route = createFileRoute("/portal/login")({
  head: () => PORTAL_HEAD,
  component: PortalLogin,
});

function PortalLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "link">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const requestAccess = useServerFn(requestPortalAccess);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/portal/drafts", replace: true });
    });
  }, [navigate]);

  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error("Incorrect email or password.");
    },
    onSuccess: () => navigate({ to: "/portal/drafts", replace: true }),
  });
  const sendLink = useMutation({
    mutationFn: () => requestAccess({ data: { email: email.trim(), origin: window.location.origin } }),
  });

  return (
    <PortalCard
      title={mode === "signin" ? "Sign in" : "Set or reset your password"}
      intro={mode === "signin" ? "Authorised access only." : "Enter your email and we'll send a secure link if it is authorised."}
    >
      <form
        className="mt-6 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (mode === "signin") signIn.mutate(); else sendLink.mutate();
        }}
      >
        <div>
          <label htmlFor="portal-email" className="text-sm font-medium">Email</label>
          <input id="portal-email" type="email" autoComplete="username" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} className={portalInput} />
        </div>
        {mode === "signin" && (
          <div>
            <label htmlFor="portal-password" className="text-sm font-medium">Password</label>
            <input id="portal-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={portalInput} />
          </div>
        )}
        {mode === "signin" && signIn.isError && <p role="alert" className="text-sm text-destructive">{signIn.error.message}</p>}
        {mode === "link" && sendLink.isSuccess && (
          <p role="status" className="text-sm text-muted-foreground">If that address is authorised, a secure link is on its way. It can take a minute to arrive.</p>
        )}
        {mode === "link" && sendLink.isError && <p role="alert" className="text-sm text-destructive">That didn't go through. Please try again.</p>}
        <button type="submit" disabled={signIn.isPending || sendLink.isPending} className={portalButton}>
          {mode === "signin" ? (signIn.isPending ? "Signing in…" : "Sign in") : (sendLink.isPending ? "Sending…" : "Email me a secure link")}
        </button>
      </form>
      <button type="button" onClick={() => setMode(mode === "signin" ? "link" : "signin")} className="mt-5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
        {mode === "signin" ? "First time here or forgot your password?" : "Back to sign in"}
      </button>
    </PortalCard>
  );
}
