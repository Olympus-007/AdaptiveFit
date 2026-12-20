import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardNav from "@/components/dashboard-nav";
import { signOut } from "./actions";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const claims = authData?.claims;
  if (typeof claims?.sub !== "string") redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", claims.sub).maybeSingle();
  const email = typeof claims.email === "string" ? claims.email : "";
  const name = profile?.display_name || email.split("@")[0] || "Athlete";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/dashboard" className="sidebar-brand"><span className="brand-mark">A</span><span>Adaptive<span className="brand-accent">Fit</span></span></Link>
        <p className="sidebar-caption">YOUR SPACE</p>
        <DashboardNav />
        <div className="sidebar-note">
          <span className="note-mark">✦</span>
          <strong>Progress at your pace</strong>
          <p>Small, steady steps make strong habits.</p>
        </div>
      </aside>
      <div className="app-frame">
        <header className="topbar">
          <div className="topbar-copy"><span>AdaptiveFit workspace</span><strong>Welcome back, {name}</strong></div>
          <div className="topbar-user">
            <span className="user-avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
            <span className="user-details"><strong>{name}</strong><small>Personal account</small></span>
            <form action={signOut}><button className="signout-button" type="submit">Sign out</button></form>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}
