"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ProfileFormProps = {
  userId: string;
  initialDisplayName: string;
  units: "metric" | "imperial";
  completed: boolean;
};

export default function ProfileForm({ userId, initialDisplayName, units, completed }: ProfileFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [measurementUnits, setMeasurementUnits] = useState(units);
  const [editing, setEditing] = useState(!completed);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = displayName.trim();
    if (cleanedName.length < 2 || cleanedName.length > 40) {
      setIsError(true);
      setMessage("Enter a display name between 2 and 40 characters.");
      return;
    }

    setSaving(true);
    setMessage("");
    setIsError(false);

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("profiles")
        .update({ display_name: cleanedName, units: measurementUnits, profile_completed: true, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("No profile row was updated. Please sign out and sign in again.");

      setDisplayName(cleanedName);
      setMessage("Profile saved.");
      setEditing(false);
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <div className="profile-display">
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="secondary-button" type="button" onClick={() => { setMessage(""); setEditing(true); }}>
          Edit profile
        </button>
      </div>
    );
  }

  return (
    <form className="auth-form profile-form" onSubmit={handleSubmit}>
      <label htmlFor="display_name">Display name</label>
      <input
        id="display_name"
        name="display_name"
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
        minLength={2}
        maxLength={40}
        required
      />
      <label htmlFor="measurement_units">Measurement units</label>
      <select id="measurement_units" value={measurementUnits} onChange={(event) => setMeasurementUnits(event.target.value as "metric" | "imperial")}>
        <option value="metric">Metric (kilometres, kilograms)</option>
        <option value="imperial">Imperial (miles, pounds)</option>
      </select>
      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save profile"}
      </button>
      {completed && <button className="secondary-button" type="button" onClick={() => setEditing(false)}>Cancel</button>}
      {message && <p className={isError ? "auth-message auth-error" : "auth-message"} role={isError ? "alert" : "status"}>{message}</p>}
    </form>
  );
}
