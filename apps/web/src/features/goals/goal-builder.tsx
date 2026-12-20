"use client";

import { useState } from "react";
import { saveFitnessGoal } from "@/app/dashboard/goals/actions";

type GoalType = "workouts" | "minutes" | "steps";
type Goal = { type: GoalType; target: number };

export default function GoalBuilder({ workoutsThisWeek, initialGoal }: { workoutsThisWeek: number; initialGoal: { goal_type: GoalType; target: number } | null }) {
  const [goal, setGoal] = useState<Goal>(initialGoal ? { type: initialGoal.goal_type, target: initialGoal.target } : { type: "workouts", target: 3 });
  const [target, setTarget] = useState(String(initialGoal?.target ?? 3));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const currentWorkoutTarget = initialGoal?.goal_type === "workouts" ? initialGoal.target : 3;
  const metCurrentTarget = workoutsThisWeek >= currentWorkoutTarget;
  const recommended = metCurrentTarget
    ? Math.min(14, currentWorkoutTarget + 1)
    : Math.max(1, currentWorkoutTarget - 1);
  const recommendationReason = metCurrentTarget
    ? `You logged ${workoutsThisWeek} ${workoutsThisWeek === 1 ? "workout" : "workouts"} in the last 7 days and met your ${currentWorkoutTarget}-workout target. Try adding one session to build gradually.`
    : `You logged ${workoutsThisWeek} ${workoutsThisWeek === 1 ? "workout" : "workouts"} in the last 7 days, below the ${currentWorkoutTarget}-workout target. A smaller target may be easier to fit into your routine.`;

  async function saveGoal(nextGoal: Goal) {
    setGoal(nextGoal);
    setTarget(String(nextGoal.target));
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const result = await saveFitnessGoal(nextGoal.type, nextGoal.target);
      if (result.error) setError(result.error);
      else setSaved(true);
    } catch {
      setError("Your goal could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="goals-grid">
      <section className="panel goal-editor"><p className="eyebrow">YOUR TARGET</p><h2>Make it yours</h2><p className="muted">Choose a simple target that fits the way you want to move.</p>
        <label className="field-label" htmlFor="goal-type">I want to track</label>
        <select id="goal-type" value={goal.type} onChange={(event) => { const type = event.target.value as GoalType; setGoal({ ...goal, type }); setSaved(false); }}>
          <option value="workouts">Workouts per week</option><option value="minutes">Active minutes per week</option><option value="steps">Steps per day</option>
        </select>
        <label className="field-label" htmlFor="goal-target">My target</label>
        <div className="goal-input-row"><input id="goal-target" type="number" min={goal.type === "workouts" ? 1 : 100} max={goal.type === "workouts" ? 14 : 100000} value={target} onChange={(event) => { setTarget(event.target.value); setSaved(false); }} /><span>{goal.type === "workouts" ? "sessions / week" : goal.type === "minutes" ? "minutes / week" : "steps / day"}</span></div>
        <button className="primary-button" type="button" onClick={() => void saveGoal({ type: goal.type, target: Number(target) })} disabled={saving || !Number(target)}>{saving ? "Saving..." : "Save goal"}</button>
        {saved && <p className="saved-hint" role="status">Goal saved to your account.</p>}
        {error && <p className="auth-message auth-error" role="alert">{error}</p>}
      </section>
      <section className="panel recommendation-card"><div className="recommendation-spark">✦</div><p className="eyebrow">A GENTLE RECOMMENDATION</p><h2>Try {recommended} workouts next week.</h2><p className="muted">{recommendationReason}</p><button className="secondary-button" type="button" disabled={saving} onClick={() => void saveGoal({ type: "workouts", target: recommended })}>{saving ? "Saving..." : "Use this goal"}</button><span className="preview-label">Suggested from your recent workouts and current target</span></section>
      <section className="goal-tip"><span>✳</span><div><strong>Keep goals flexible</strong><p>It’s okay to adjust a target when your schedule or energy changes.</p></div></section>
    </div>
  );
}
