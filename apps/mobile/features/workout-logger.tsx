import { useCallback, useEffect, useState } from "react";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase } from "@/lib/supabase";

const activities = [
  { value: "walking", label: "Walking" },
  { value: "running", label: "Running" },
  { value: "cycling", label: "Cycling" },
  { value: "strength", label: "Strength" },
  { value: "yoga", label: "Yoga" },
  { value: "sports", label: "Sports" },
  { value: "other", label: "Other" },
] as const;

type Activity = (typeof activities)[number]["value"];
type Workout = { id: string; activity_type: Activity; started_at: string; duration_minutes: number; notes: string };

export default function WorkoutLogger({ userId }: { userId: string }) {
  const [activity, setActivity] = useState<Activity>("walking");
  const [startedAt, setStartedAt] = useState(new Date());
  const [duration, setDuration] = useState("30");
  const [notes, setNotes] = useState("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const loadWorkouts = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("workout_logs")
        .select("id, activity_type, started_at, duration_minutes, notes")
        .eq("user_id", userId)
        .order("started_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      setIsError(false);
      setMessage((current) => current === "Your recent workouts could not be loaded." ? "" : current);
      setWorkouts((data ?? []) as Workout[]);
    } catch {
      setIsError(true);
      setMessage("Your recent workouts could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { void loadWorkouts(); }, [loadWorkouts]);

  async function saveWorkout() {
    if (!supabase) return;
    const minutes = Number(duration);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      setIsError(true);
      setMessage("Enter a duration between 1 and 1,440 minutes.");
      return;
    }
    if (startedAt.getTime() > Date.now()) {
      setIsError(true);
      setMessage("Choose a workout date and time in the past.");
      return;
    }

    setSaving(true);
    setMessage("");
    setIsError(false);
    try {
      const { error } = await supabase.from("workout_logs").insert({
        user_id: userId,
        activity_type: activity,
        started_at: startedAt.toISOString(),
        duration_minutes: minutes,
        notes: notes.trim(),
        source: "manual",
      });
      if (error) throw error;
      setNotes("");
      setDuration("30");
      setStartedAt(new Date());
      setMessage("Workout saved to your account.");
      await loadWorkouts();
    } catch {
      setIsError(true);
      setMessage("Workout could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function updateDate(selectedDate?: Date) {
    setShowDatePicker(false);
    if (!selectedDate) return;
    const next = new Date(startedAt);
    next.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
    setStartedAt(next);
  }

  function updateTime(selectedTime?: Date) {
    setShowTimePicker(false);
    if (!selectedTime) return;
    const next = new Date(startedAt);
    next.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
    setStartedAt(next);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>MANUAL WORKOUT</Text>
      <Text style={styles.title}>Log a workout</Text>
      <Text style={styles.help}>Choose an activity and how long you moved.</Text>

      <Text style={styles.label}>Activity</Text>
      <View style={styles.activities}>
        {activities.map((item) => {
          const selected = activity === item.value;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setActivity(item.value)}
              style={[styles.activityChip, selected && styles.activityChipSelected]}
            >
              <Text style={[styles.activityText, selected && styles.activityTextSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Date and time</Text>
      <View style={styles.dateTimeRow}>
        <Pressable style={styles.dateTimeButton} onPress={() => setShowDatePicker(true)} accessibilityRole="button">
          <Text style={styles.dateTimeCaption}>Date</Text>
          <Text style={styles.dateTimeValue}>{startedAt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</Text>
        </Pressable>
        <Pressable style={styles.dateTimeButton} onPress={() => setShowTimePicker(true)} accessibilityRole="button">
          <Text style={styles.dateTimeCaption}>Time</Text>
          <Text style={styles.dateTimeValue}>{startedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</Text>
        </Pressable>
      </View>
      {showDatePicker && <DateTimePicker value={startedAt} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} presentation="dialog" maximumDate={new Date()} onValueChange={(_event, selectedDate) => updateDate(selectedDate)} onDismiss={() => setShowDatePicker(false)} />}
      {showTimePicker && <DateTimePicker value={startedAt} mode="time" display={Platform.OS === "ios" ? "spinner" : "default"} presentation="dialog" onValueChange={(_event, selectedTime) => updateTime(selectedTime)} onDismiss={() => setShowTimePicker(false)} />}

      <Text style={styles.label}>Duration in minutes</Text>
      <TextInput
        accessibilityLabel="Workout duration in minutes"
        style={styles.input}
        value={duration}
        onChangeText={setDuration}
        keyboardType="number-pad"
        maxLength={4}
        placeholder="30"
      />

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        accessibilityLabel="Workout notes"
        style={[styles.input, styles.notesInput]}
        value={notes}
        onChangeText={setNotes}
        maxLength={500}
        multiline
        textAlignVertical="top"
        placeholder="How did it go?"
      />
      <Text style={styles.characterCount}>{notes.length}/500</Text>

      <Pressable style={[styles.button, saving && styles.disabled]} onPress={() => void saveWorkout()} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save workout</Text>}
      </Pressable>
      {message ? <Text style={isError ? styles.error : styles.success} accessibilityRole={isError ? "alert" : "text"}>{message}</Text> : null}

      <View style={styles.historyHeading}><Text style={styles.historyTitle}>Recent workouts</Text><Pressable onPress={() => void loadWorkouts()} accessibilityRole="button"><Text style={styles.refresh}>Refresh</Text></Pressable></View>
      {loading ? <ActivityIndicator color="#167a55" /> : workouts.length ? workouts.map((workout) => (
        <View key={workout.id} style={styles.workoutRow}>
          <View style={styles.workoutCopy}>
            <Text style={styles.workoutName}>{activities.find((item) => item.value === workout.activity_type)?.label ?? "Workout"}</Text>
            <Text style={styles.workoutDate}>{new Date(workout.started_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</Text>
          </View>
          <Text style={styles.workoutDuration}>{workout.duration_minutes} min</Text>
        </View>
      )) : <Text style={styles.empty}>Your saved workouts will appear here.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: "100%", maxWidth: 480, padding: 24, borderRadius: 22, backgroundColor: "#fff", gap: 10 },
  eyebrow: { color: "#167a55", fontSize: 11, fontWeight: "800", letterSpacing: 1.1 },
  title: { color: "#15251f", fontSize: 23, fontWeight: "800" },
  help: { color: "#66766e", fontSize: 14, lineHeight: 20, marginBottom: 3 },
  label: { color: "#273a31", fontSize: 13, fontWeight: "700", marginTop: 5 },
  activities: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  activityChip: { minHeight: 39, justifyContent: "center", paddingHorizontal: 13, borderWidth: 1, borderColor: "#d6e1da", borderRadius: 20, backgroundColor: "#fff" },
  activityChipSelected: { borderColor: "#167a55", backgroundColor: "#eaf5ec" },
  activityText: { color: "#52645a", fontSize: 13, fontWeight: "600" },
  activityTextSelected: { color: "#126846", fontWeight: "800" },
  dateTimeRow: { flexDirection: "row", gap: 10 },
  dateTimeButton: { flex: 1, minHeight: 55, justifyContent: "center", gap: 3, paddingHorizontal: 12, borderWidth: 1, borderColor: "#d6e1da", borderRadius: 11, backgroundColor: "#fff" },
  dateTimeCaption: { color: "#849188", fontSize: 11 },
  dateTimeValue: { color: "#25372e", fontSize: 14, fontWeight: "700" },
  input: { minHeight: 48, borderWidth: 1, borderColor: "#d6e1da", borderRadius: 11, paddingHorizontal: 13, paddingVertical: 11, color: "#15251f", fontSize: 16 },
  notesInput: { minHeight: 82 },
  characterCount: { alignSelf: "flex-end", marginTop: -7, color: "#849188", fontSize: 11 },
  button: { minHeight: 49, borderRadius: 11, backgroundColor: "#167a55", justifyContent: "center", alignItems: "center", marginTop: 4 },
  disabled: { opacity: 0.65 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  success: { color: "#167a55", textAlign: "center", lineHeight: 20 },
  error: { color: "#9e3029", textAlign: "center", lineHeight: 20 },
  historyHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  historyTitle: { color: "#15251f", fontSize: 16, fontWeight: "800" },
  refresh: { color: "#167a55", fontSize: 13, fontWeight: "700", padding: 5 },
  workoutRow: { minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#edf1ed", paddingVertical: 9 },
  workoutCopy: { gap: 3 },
  workoutName: { color: "#25372e", fontSize: 14, fontWeight: "700" },
  workoutDate: { color: "#849188", fontSize: 12 },
  workoutDuration: { color: "#167a55", fontSize: 13, fontWeight: "800" },
  empty: { color: "#849188", fontSize: 13, paddingVertical: 8 },
});
