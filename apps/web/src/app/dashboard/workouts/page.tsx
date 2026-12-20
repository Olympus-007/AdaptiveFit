import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkoutForm from "@/features/workouts/workout-form";

const activityLabels: Record<string, string> = {
  walking: "Walking", running: "Running", cycling: "Cycling", strength: "Strength training",
  yoga: "Yoga", sports: "Sports", other: "Other",
};

export default async function WorkoutsPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");

  const { data: workouts, error } = await supabase
    .from("workout_logs")
    .select("id, activity_type, started_at, duration_minutes, notes")
    .order("started_at", { ascending: false })
    .limit(50);

  return (
    <div className="dashboard-view">
      <div className="page-heading"><div><p className="eyebrow">BUILD YOUR HISTORY</p><h1>Workouts</h1><p className="muted">Record a session and keep your recent activity in one place.</p></div></div>
      <div className="workouts-layout">
        <section className="panel workout-entry"><p className="eyebrow">NEW SESSION</p><h2>Log a workout</h2><p className="muted">Add an activity you’ve completed.</p><WorkoutForm userId={userId} /></section>
        <section className="panel workout-history"><div className="panel-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>Recent workouts</h2></div><span className="soft-pill">{workouts?.length ?? 0} sessions</span></div>
          {error ? <p className="auth-message auth-error" role="alert">Could not load workouts. Run the workout migration in Supabase, then refresh.</p> : workouts?.length ? (
            <ul className="workout-list">{workouts.map((workout) => <li className="workout-item" key={workout.id}><div><strong>{activityLabels[workout.activity_type] ?? workout.activity_type}</strong><time dateTime={workout.started_at}>{new Date(workout.started_at).toLocaleString()}</time></div><span>{workout.duration_minutes} min</span>{workout.notes && <p>{workout.notes}</p>}</li>)}</ul>
          ) : <div className="empty-state"><p>Your log is ready when you are.</p><span>Completed workouts will appear here.</span></div>}
        </section>
      </div>
      <p className="privacy-note">Your workout history is private to your account.</p>
    </div>
  );
}
