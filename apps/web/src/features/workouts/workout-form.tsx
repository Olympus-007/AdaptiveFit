"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const activities = ["walking", "running", "cycling", "strength", "yoga", "sports", "other"] as const;

function currentLocalDateTime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export default function WorkoutForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [startedAt, setStartedAt] = useState("");
  const [activity, setActivity] = useState<(typeof activities)[number]>("walking");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => setStartedAt(currentLocalDateTime()), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setSaving(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.from("workout_logs").insert({
        user_id: userId,
        activity_type: activity,
        started_at: new Date(startedAt).toISOString(),
        duration_minutes: Number(duration),
        notes: notes.trim(),
      });
      if (error) throw error;

      setMessage("Workout saved.");
      setStartedAt(currentLocalDateTime());
      setActivity("walking");
      setDuration("");
      setNotes("");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not save this workout. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="auth-form workout-form" onSubmit={handleSubmit}>
      <label htmlFor="activity">Activity</label>
      <select id="activity" value={activity} onChange={(event) => setActivity(event.target.value as (typeof activities)[number])}>
        {activities.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
      </select>

      <label htmlFor="started_at">Date and time</label>
      <input id="started_at" type="datetime-local" value={startedAt} onChange={(event) => setStartedAt(event.target.value)} required />

      <label htmlFor="duration">Duration (minutes)</label>
      <input id="duration" type="number" min={1} max={1440} value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="e.g. 30" required />

      <label htmlFor="notes">Notes (optional)</label>
      <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} rows={3} placeholder="How did it go?" />

      <button className="primary-button" type="submit" disabled={saving || !startedAt}>
        {saving ? "Saving…" : "Save workout"}
      </button>
      {message && <p className={isError ? "auth-message auth-error" : "auth-message"} role={isError ? "alert" : "status"}>{message}</p>}
    </form>
  );
}
