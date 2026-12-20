import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const activityLabels: Record<string, string> = {
  walking: "Walking",
  running: "Running",
  cycling: "Cycling",
  strength: "Strength training",
  yoga: "Yoga",
  sports: "Sports",
  other: "Other",
};

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getComparison(current: number, previous: number) {
  if (previous === 0) return current > 0 ? "New this period" : "No change";
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) return "Same as last period";
  return `${change > 0 ? "+" : ""}${change}% vs. previous 30 days`;
}

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayAfter = new Date(today);
  todayAfter.setDate(todayAfter.getDate() + 1);
  const recentStart = new Date(today);
  recentStart.setDate(recentStart.getDate() - 29);
  const previousStart = new Date(recentStart);
  previousStart.setDate(previousStart.getDate() - 30);

  const [{ data: logs, error }, { data: stepRows, error: stepError }, { data: goal }] = await Promise.all([
    supabase.from("workout_logs")
      .select("id, activity_type, started_at, duration_minutes")
      .eq("user_id", userId)
      .gte("started_at", previousStart.toISOString())
      .lt("started_at", todayAfter.toISOString())
      .order("started_at", { ascending: false })
      .limit(1000),
    supabase.from("step_summaries")
      .select("local_date, step_count")
      .eq("user_id", userId)
      .gte("local_date", dayKey(previousStart))
      .lt("local_date", dayKey(todayAfter))
      .order("local_date", { ascending: true }),
    supabase.from("fitness_goals").select("goal_type, target").eq("user_id", userId).maybeSingle(),
  ]);

  const allLogs = logs ?? [];
  const recentLogs = allLogs.filter((log) => new Date(log.started_at) >= recentStart);
  const previousLogs = allLogs.filter((log) => new Date(log.started_at) < recentStart);
  const totalMinutes = recentLogs.reduce((sum, log) => sum + log.duration_minutes, 0);
  const previousMinutes = previousLogs.reduce((sum, log) => sum + log.duration_minutes, 0);
  const allSteps = stepRows ?? [];
  const recentSteps = allSteps.filter((row) => row.local_date >= dayKey(recentStart));
  const previousSteps = allSteps.filter((row) => row.local_date < dayKey(recentStart));
  const recentStepTotal = recentSteps.reduce((sum, row) => sum + row.step_count, 0);
  const previousStepTotal = previousSteps.reduce((sum, row) => sum + row.step_count, 0);
  const stepsByDay = new Map(allSteps.map((row) => [row.local_date, row.step_count]));
  const days = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(recentStart);
    date.setDate(recentStart.getDate() + index);
    const count = recentLogs.filter((log) => dayKey(new Date(log.started_at)) === dayKey(date)).length;
    return { date, count, key: dayKey(date) };
  });
  const maxCount = Math.max(1, ...days.map((day) => day.count));
  const stepsPerDay = days.map((day) => ({ ...day, steps: stepsByDay.get(day.key) ?? 0 }));
  const maxSteps = Math.max(1, ...stepsPerDay.map((day) => day.steps));
  const activeDayKeys = new Set(days.filter((day) => day.count > 0).map((day) => day.key));

  let currentStreak = 0;
  const streakStart = new Date(today);
  if (!activeDayKeys.has(dayKey(streakStart))) streakStart.setDate(streakStart.getDate() - 1);
  while (currentStreak < 30 && activeDayKeys.has(dayKey(streakStart))) {
    currentStreak += 1;
    streakStart.setDate(streakStart.getDate() - 1);
  }

  const activityCounts = recentLogs.reduce<Record<string, number>>((totals, log) => {
    totals[log.activity_type] = (totals[log.activity_type] ?? 0) + 1;
    return totals;
  }, {});
  const breakdown = Object.entries(activityCounts).sort((a, b) => b[1] - a[1]);
  const maxActivityCount = Math.max(1, ...breakdown.map(([, count]) => count));
  const averageMinutes = recentLogs.length ? Math.round(totalMinutes / recentLogs.length) : 0;
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);
  const workoutsThisWeek = allLogs.filter((log) => new Date(log.started_at) >= weekStart);
  const todayStepCount = stepsByDay.get(dayKey(today)) ?? 0;
  const goalProgress = goal?.goal_type === "workouts"
    ? workoutsThisWeek.length
    : goal?.goal_type === "minutes"
      ? workoutsThisWeek.reduce((sum, log) => sum + log.duration_minutes, 0)
      : todayStepCount;
  const goalUnit = goal?.goal_type === "workouts" ? "workouts this week" : goal?.goal_type === "minutes" ? "active minutes this week" : "steps today";
  const goalPercent = goal ? Math.min(100, Math.round((goalProgress / goal.target) * 100)) : 0;

  return (
    <div className="dashboard-view">
      <div className="page-heading">
        <div><p className="eyebrow">NOTICE YOUR PROGRESS</p><h1>Progress</h1><p className="muted">A month of movement, measured one session at a time.</p></div>
        <span className="soft-pill">LAST 30 DAYS</span>
      </div>

      {error ? (
        <section className="panel"><p className="auth-message auth-error" role="alert">Could not load your workout data. Check that the workout migration is applied.</p></section>
      ) : (
        <>
          <section className="metric-grid progress-metrics" aria-label="Thirty day activity summary">
            <article className="metric-card"><div className="metric-icon mint">WK</div><p>Workouts</p><strong>{recentLogs.length}</strong><span>{getComparison(recentLogs.length, previousLogs.length)}</span></article>
            <article className="metric-card"><div className="metric-icon peach">MN</div><p>Active minutes</p><strong>{totalMinutes}</strong><span>{getComparison(totalMinutes, previousMinutes)}</span></article>
            <article className="metric-card"><div className="metric-icon blue">ST</div><p>Steps recorded</p><strong>{recentStepTotal.toLocaleString()}</strong><span>{stepError ? "Step data unavailable" : getComparison(recentStepTotal, previousStepTotal)}</span></article>
            <article className="metric-card"><div className="metric-icon lilac">AV</div><p>Average session</p><strong>{averageMinutes}</strong><span>minutes per workout</span></article>
            <article className="metric-card"><div className="metric-icon blue">CS</div><p>Current streak</p><strong>{currentStreak} {currentStreak === 1 ? "day" : "days"}</strong><span>{activeDayKeys.size} active days this month</span></article>
          </section>

          <section className="panel month-chart-panel">
            <div className="panel-heading"><div><h2>Your movement over 30 days</h2><p className="muted">Each bar represents workouts logged that day.</p></div><span className="chart-legend"><span className="legend-dot" /> Workout logged</span></div>
            <div className="month-chart" role="img" aria-label={`Daily workout counts for the last 30 days: ${days.map((day) => `${day.key}, ${day.count}`).join("; ")}`}>
              {days.map((day, index) => <div className="month-chart-day" key={day.key} title={`${day.date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${day.count} ${day.count === 1 ? "workout" : "workouts"}`}><div className="month-chart-track"><span style={{ height: `${day.count ? Math.max(9, (day.count / maxCount) * 100) : 3}%` }} /></div><span>{index === 0 || index % 5 === 0 || index === 29 ? day.date.getDate() : ""}</span></div>)}
            </div>
            <div className="month-chart-axis"><span>{days[0].date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><span>Today</span></div>
          </section>

          <section className="panel month-chart-panel">
            <div className="panel-heading"><div><h2>Daily steps</h2><p className="muted">Step totals synced from your mobile app over the last 30 days.</p></div><span className="chart-legend"><span className="legend-dot" /> Steps synced</span></div>
            {stepError ? <p className="auth-message auth-error" role="alert">Could not load step summaries. Check that the step-summary migration is applied.</p> : (
              <div className="month-chart" role="img" aria-label={`Daily step totals for the last 30 days: ${stepsPerDay.map((day) => `${day.key}, ${day.steps} steps`).join("; ")}`}>
                {stepsPerDay.map((day, index) => <div className="month-chart-day" key={day.key} title={`${day.date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${day.steps.toLocaleString()} steps`}><div className="month-chart-track"><span style={{ height: `${day.steps ? Math.max(9, (day.steps / maxSteps) * 100) : 3}%` }} /></div><span>{index === 0 || index % 5 === 0 || index === 29 ? day.date.getDate() : ""}</span></div>)}
              </div>
            )}
            <div className="month-chart-axis"><span>{days[0].date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><span>Today</span></div>
          </section>

          {goal && <section className="panel consistency-card"><p className="eyebrow">YOUR CURRENT TARGET</p><h2>{goal.target.toLocaleString()} {goalUnit}</h2><p className="muted">You have reached {goalProgress.toLocaleString()} of {goal.target.toLocaleString()} {goalUnit} so far.</p><div className="progress-track" role="meter" aria-valuenow={goalPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Current goal progress"><span style={{ width: `${goalPercent}%` }} /></div></section>}

          <div className="dashboard-columns progress-columns analytics-columns">
            <section className="panel breakdown-panel">
              <p className="eyebrow">ACTIVITY MIX</p><h2>What you’ve been doing</h2>
              {breakdown.length ? <ul className="activity-mix-list">{breakdown.map(([activity, count]) => <li key={activity}><div className="activity-mix-label"><span>{activityLabels[activity] ?? activity}</span><strong>{count} {count === 1 ? "workout" : "workouts"}</strong></div><div className="progress-track"><span style={{ width: `${(count / maxActivityCount) * 100}%` }} /></div></li>)}</ul> : <p className="muted">Your activity mix will appear after you log a workout.</p>}
            </section>

            <section className="panel consistency-card">
              <p className="eyebrow">SHOWING UP ADDS UP</p><h2>Your consistency</h2>
              <p className="muted">You logged movement on <strong>{activeDayKeys.size}</strong> of the last 30 days.</p>
              <div className="consistency-grid" role="img" aria-label={`Workout activity calendar for the last 30 days; ${activeDayKeys.size} active days`}>
                {days.map((day) => <span key={day.key} className={day.count ? "consistency-day active" : "consistency-day"} title={`${day.key}: ${day.count ? "workout logged" : "no workout logged"}`} />)}
              </div>
              <div className="consistency-legend"><span><i className="consistency-day active" /> Workout logged</span><span><i className="consistency-day" /> Rest day</span></div>
              <div className="streak-note"><span aria-hidden="true">✦</span><p>{currentStreak ? `You’re on a ${currentStreak}-day streak. Keep it comfortable and make rest part of your routine.` : "Start a new streak whenever you’re ready. Rest days are part of progress too."}</p></div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
