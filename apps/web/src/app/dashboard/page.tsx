import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const activityLabels: Record<string, string> = {
  walking: "Walking", running: "Running", cycling: "Cycling", strength: "Strength training",
  yoga: "Yoga", sports: "Sports", other: "Other",
};

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const today = new Date();
  const todayKey = dayKey(today);
  const [{ data: workouts, error }, { data: goal }, { data: todaySteps }] = await Promise.all([
    supabase.from("workout_logs")
      .select("id, activity_type, started_at, duration_minutes, notes")
      .eq("user_id", userId)
      .gte("started_at", since.toISOString())
      .order("started_at", { ascending: false })
      .limit(50),
    supabase.from("fitness_goals").select("goal_type, target").eq("user_id", userId).maybeSingle(),
    supabase.from("step_summaries").select("step_count").eq("user_id", userId).eq("local_date", todayKey).maybeSingle(),
  ]);

  const logs = workouts ?? [];
  const minutes = logs.reduce((total, workout) => total + workout.duration_minutes, 0);
  const goalProgress = goal?.goal_type === "workouts" ? logs.length : goal?.goal_type === "minutes" ? minutes : Number(todaySteps?.step_count ?? 0);
  const goalUnit = goal?.goal_type === "workouts" ? "sessions / week" : goal?.goal_type === "minutes" ? "minutes / week" : "steps / day";
  const goalPercent = goal ? Math.min(100, Math.round((goalProgress / goal.target) * 100)) : 0;
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(since);
    date.setDate(since.getDate() + index);
    const count = logs.filter((workout) => dayKey(new Date(workout.started_at)) === dayKey(date)).length;
    return { label: date.toLocaleDateString("en-US", { weekday: "short" }), count, date };
  });
  const maxCount = Math.max(1, ...week.map((day) => day.count));
  const name = typeof authData?.claims.email === "string" ? authData.claims.email.split("@")[0] : "there";

  return (
    <div className="dashboard-view">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR FITNESS SPACE</p><h1>Your week, at a glance.</h1><p className="muted">A clear view of the habits you’re building.</p></div>
        <Link className="primary-button" href="/dashboard/workouts">＋ Log a workout</Link>
      </div>

      <section className="welcome-banner">
        <div><span className="banner-kicker">KEEP YOUR MOMENTUM</span><h2>Good to see you, {name}.</h2><p>Every workout counts. Keep showing up for yourself.</p></div>
        <div className="banner-decoration" aria-hidden="true"><span>✳</span><span>✦</span><span>●</span></div>
      </section>

      <section className="metric-grid" aria-label="Activity summary">
        <article className="metric-card"><div className="metric-icon mint">WK</div><p>Workouts</p><strong>{error ? "—" : logs.length}</strong><span>in the last 7 days</span></article>
        <article className="metric-card"><div className="metric-icon peach">MN</div><p>Active minutes</p><strong>{error ? "—" : minutes}</strong><span>in the last 7 days</span></article>
        <article className="metric-card"><div className="metric-icon blue">ST</div><p>Daily steps</p><strong>{todaySteps ? Number(todaySteps.step_count).toLocaleString() : "—"}</strong><span>{todaySteps ? "synced from mobile" : "No mobile steps synced today"}</span></article>
        <article className="metric-card"><div className="metric-icon lilac">GL</div><p>Current goal</p><strong>{goal ? `${goal.target.toLocaleString()} ${goal.goal_type === "workouts" ? "sessions" : goal.goal_type === "minutes" ? "min" : "steps"}` : "Set one"}</strong><span>{goal ? `${goalProgress.toLocaleString()} / ${goal.target.toLocaleString()} ${goalUnit}` : "Choose a target that fits"}</span>{goal && <div className="challenge-progress" role="meter" aria-valuenow={goalPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Current goal progress"><div className="progress-track"><span style={{ width: `${goalPercent}%` }} /></div></div>}<Link href="/dashboard/goals">{goal ? "Update goal →" : "Choose a target →"}</Link></article>
      </section>

      <div className="dashboard-columns">
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h2>Movement this week</h2><p className="muted">Your logged workouts over the last 7 days</p></div><Link href="/dashboard/progress" className="text-link">View progress →</Link></div>
          {error ? <p className="auth-message auth-error">Workout data could not be loaded. Check that the workout migration is applied.</p> : (
            <div className="week-chart" role="img" aria-label={`Workout counts for the last seven days: ${week.map((day) => `${day.label} ${day.count}`).join(", ")}`}>
              {week.map((day) => <div className="chart-day" key={dayKey(day.date)}><div className="bar-track"><span className="bar-fill" style={{ height: `${day.count ? Math.max(14, (day.count / maxCount) * 100) : 4}%` }} /></div><span className="chart-label">{day.label}</span></div>)}
            </div>
          )}
          <div className="chart-legend"><span className="legend-dot" /> Workout logged</div>
        </section>

        <section className="panel goal-prompt">
          <div className="goal-art" aria-hidden="true"><span>✦</span></div>
          <p className="eyebrow">A GENTLE NEXT STEP</p>
          <h2>Choose a goal that feels doable.</h2>
          <p className="muted">Set a weekly workout or activity target that fits your routine.</p>
          <Link className="secondary-button" href="/dashboard/goals">Explore goals</Link>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading"><div><h2>Recent workouts</h2><p className="muted">A little progress, one session at a time.</p></div><Link href="/dashboard/workouts" className="text-link">All workouts →</Link></div>
        {error ? <p className="muted">Workout history is unavailable right now.</p> : logs.length ? (
          <div className="recent-list">{logs.slice(0, 4).map((workout) => <article className="recent-row" key={workout.id}><span className="activity-dot">{(activityLabels[workout.activity_type] ?? "Workout").slice(0, 1)}</span><div className="recent-copy"><strong>{activityLabels[workout.activity_type] ?? workout.activity_type}</strong><span>{new Date(workout.started_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span></div><span className="recent-duration">{workout.duration_minutes} min</span></article>)}</div>
        ) : <div className="empty-state"><p>No workouts this week yet.</p><Link href="/dashboard/workouts" className="text-link">Log your first workout →</Link></div>}
      </section>
    </div>
  );
}
