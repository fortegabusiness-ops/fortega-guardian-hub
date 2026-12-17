import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PORTAL_HEAD, PortalCard, portalButton, portalInput } from "@/components/articles/PortalShell";

export const Route = createFileRoute("/portal/reset-password")({
  head: () => PORTAL_HEAD,
  component: PortalResetPassword,
});

const MIN_LENGTH = 12;

function PortalResetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery") || window.location.search.includes("code=");
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (session && fromLink)) setState("ready");
    });
    void supabase.auth.getSession().then(({ data }) => {
      setState((current) => (current === "ready" ? current : data.session && fromLink ? "ready" : fromLink ? "checking" : "invalid"));
    });
    const timer = window.setTimeout(() => setState((current) => (current === "checking" ? "invalid" : current)), 8000);
    return () => { subscription.subscription.unsubscribe(); window.clearTimeout(timer); };
  }, []);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(/pwned|weak|known/i.test(error.message)
        ? "That password has appeared in a known data leak or is too weak. Please choose a different one."
        : "The password could not be saved. Please request a new link and try again.");
    },
    onSuccess: () => navigate({ to: "/portal/drafts", replace: true }),
  });

  if (state !== "ready") {
    return (
      <PortalCard title="Set your password" intro={state === "checking" ? "Checking your secure link…" : "This link is missing or has expired."}>
        {state === "invalid" && <Link to="/portal/login" className="mt-6 inline-block text-sm underline underline-offset-4">Request a new link</Link>}
      </PortalCard>
    );
  }
  return (
    <PortalCard title="Set your password" intro={`Use at least ${MIN_LENGTH} characters. A long phrase only you know works well.`}>
      <form
        className="mt-6 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (password.length < MIN_LENGTH) return setProblem(`Use at least ${MIN_LENGTH} characters.`);
          if (password !== confirm) return setProblem("The two passwords don't match.");
          setProblem("");
          save.mutate();
        }}
      >
        <div>
          <label htmlFor="portal-new-password" className="text-sm font-medium">New password</label>
          <input id="portal-new-password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={portalInput} />
        </div>
        <div>
          <label htmlFor="portal-confirm-password" className="text-sm font-medium">Confirm password</label>
          <input id="portal-confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={portalInput} />
        </div>
        {(problem || save.isError) && <p role="alert" className="text-sm text-destructive">{problem || save.error?.message}</p>}
        <button type="submit" disabled={save.isPending} className={portalButton}>{save.isPending ? "Saving…" : "Save password"}</button>
      </form>
    </PortalCard>
  );
}
