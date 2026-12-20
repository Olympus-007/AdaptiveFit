import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "@/features/profile/profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const email = typeof authData?.claims.email === "string" ? authData.claims.email : "";
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, units, profile_completed")
    .eq("id", userId)
    .maybeSingle();

  return (
    <div className="dashboard-view">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>Profile</h1>
          <p className="muted">Keep your account details and fitness preferences up to date.</p>
        </div>
      </div>

      {error ? (
        <section className="panel profile-card">
          <p className="auth-message auth-error" role="alert">Your profile could not be loaded. Refresh the page and try again.</p>
        </section>
      ) : (
        <div className="profile-layout">
          <section className="panel profile-card">
            <div className="profile-card-heading">
              <span className="profile-avatar" aria-hidden="true">{(profile?.display_name || email || "A").charAt(0).toUpperCase()}</span>
              <div><p className="eyebrow">PERSONAL DETAILS</p><h2>Your profile</h2><p className="muted">This name appears in your AdaptiveFit workspace.</p></div>
            </div>
            <ProfileForm
              userId={userId}
              initialDisplayName={profile?.display_name || email.split("@")[0] || "Athlete"}
              units={profile?.units === "imperial" ? "imperial" : "metric"}
              completed={profile?.profile_completed ?? true}
            />
          </section>

          <aside className="panel account-card">
            <p className="eyebrow">ACCOUNT ACCESS</p>
            <h2>Sign-in details</h2>
            <div className="account-detail"><span>Email address</span><strong>{email || "Not available"}</strong></div>
            <div className="account-detail"><span>Measurement units</span><strong>{profile?.units === "imperial" ? "Imperial" : "Metric"}</strong></div>
            <div className="privacy-callout"><span aria-hidden="true">◇</span><p>Your workout logs and profile are private to your account.</p></div>
          </aside>
        </div>
      )}
    </div>
  );
}
