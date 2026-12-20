import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import GoalBuilder from "@/features/goals/goal-builder";

export default async function GoalsPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getClaims();
  const userId = authData?.claims.sub;
  if (typeof userId !== "string") redirect("/login");
  const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0, 0, 0, 0);
  const [{ data: workouts }, { data: goal }] = await Promise.all([
    supabase.from("workout_logs").select("id").eq("user_id", userId).gte("started_at", since.toISOString()),
    supabase.from("fitness_goals").select("goal_type, target").eq("user_id", userId).maybeSingle(),
  ]);

  return <div className="dashboard-view"><div className="page-heading"><div><p className="eyebrow">SMALL STEPS, YOUR WAY</p><h1>Goals</h1><p className="muted">Set a target that supports consistency, not pressure.</p></div></div><GoalBuilder workoutsThisWeek={workouts?.length ?? 0} initialGoal={goal ?? null} /></div>;
}
