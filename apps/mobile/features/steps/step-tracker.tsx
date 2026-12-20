import { useEffect, useRef, useState } from "react";
import { AppState, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Pedometer } from "expo-sensors";
import { supabase } from "@/lib/supabase";

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export default function StepTracker({ userId }: { userId: string }) {
  const [steps, setSteps] = useState<number | null>(null);
  const [message, setMessage] = useState("Allow motion access to start step tracking.");
  const [isError, setIsError] = useState(false);
  const [starting, setStarting] = useState(false);
  const [tracking, setTracking] = useState(false);
  const subscription = useRef<ReturnType<typeof Pedometer.watchStepCount> | null>(null);
  const activeDate = useRef<string | null>(null);
  const startingRef = useRef(false);
  const pendingSync = useRef<{ localDate: string; stepCount: number } | null>(null);
  const syncing = useRef(false);
  const latestCount = useRef(0);
  const refreshForDate = useRef<(onResume?: boolean) => void>(() => {});

  useEffect(() => {
    const timer = setInterval(() => refreshForDate.current(), 60_000);
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshForDate.current(true);
    });
    return () => {
      clearInterval(timer);
      appState.remove();
      subscription.current?.remove();
    };
  }, []);

  async function startTracking() {
    if (!supabase || startingRef.current) return;
    const client = supabase;
    startingRef.current = true;
    setStarting(true);
    setIsError(false);
    setMessage("");

    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) {
        throw new Error(Platform.OS === "android"
          ? "Pedometer is unavailable in this Android build. Expo Go does not include the permission needed for step tracking; use an AdaptiveFit development build."
          : "A pedometer is not available on this device.");
      }

      let permission = await Pedometer.getPermissionsAsync();
      if (!permission.granted) permission = await Pedometer.requestPermissionsAsync();
      if (!permission.granted) throw new Error("Motion permission was not granted. You can enable it in your device settings.");

      const now = new Date();
      const dateKey = localDateKey(now);
      const { data: saved, error: readError } = await client
        .from("step_summaries")
        .select("step_count")
        .eq("user_id", userId)
        .eq("local_date", dateKey)
        .maybeSingle();
      if (readError) throw readError;

      let baseline = Number(saved?.step_count ?? 0);
      if (Platform.OS === "ios") {
        const deviceCount = await Pedometer.getStepCountAsync(startOfToday(), now);
        if (deviceCount) baseline = Math.max(baseline, deviceCount.steps);
      }
      setSteps(baseline);
      latestCount.current = baseline;
      activeDate.current = dateKey;

      function queueSync(stepCount: number, localDate: string) {
        pendingSync.current = { stepCount, localDate };
        if (syncing.current) return;
        syncing.current = true;

        void (async () => {
          try {
            while (pendingSync.current) {
              const next = pendingSync.current;
              pendingSync.current = null;
              try {
                const { error } = await client.from("step_summaries").upsert({
                  user_id: userId,
                  local_date: next.localDate,
                  step_count: next.stepCount,
                  source: "pedometer",
                  updated_at: new Date().toISOString(),
                }, { onConflict: "user_id,local_date" });
                if (error) throw error;
                if (latestCount.current === next.stepCount && activeDate.current === next.localDate) {
                  setIsError(false);
                  setMessage("Tracking is on. Today's steps are synced to your account.");
                }
              } catch (error) {
                const queued = pendingSync.current as { localDate: string; stepCount: number } | null;
                if (!queued || queued.localDate < next.localDate || (queued.localDate === next.localDate && queued.stepCount <= next.stepCount)) {
                  pendingSync.current = null;
                }
                setIsError(true);
                setMessage(`Steps are showing, but sync failed: ${error instanceof Error ? error.message : "Please try again."}`);
              }
            }
          } finally {
            syncing.current = false;
          }
        })();
      }

      queueSync(baseline, dateKey);
      subscription.current?.remove();
      subscription.current = Pedometer.watchStepCount((result) => {
        if (activeDate.current !== dateKey || localDateKey(new Date()) !== dateKey) return;
        const total = baseline + result.steps;
        setSteps(total);
        latestCount.current = total;
        queueSync(total, dateKey);
      });
      setTracking(true);
      setMessage(Platform.OS === "android"
        ? "Tracking is on while AdaptiveFit is open. Android background steps are not included yet."
        : "Tracking is on. Your total refreshes when you return to AdaptiveFit.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not start step tracking.");
    } finally {
      startingRef.current = false;
      setStarting(false);
    }
  }

  async function retrySync() {
    if (!supabase || steps === null || !activeDate.current) return;
    const client = supabase;
    setStarting(true);
    setIsError(false);
    setMessage("Retrying step sync...");

    try {
      const { error } = await client.from("step_summaries").upsert({
        user_id: userId,
        local_date: activeDate.current,
        step_count: latestCount.current,
        source: "pedometer",
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,local_date" });
      if (error) throw error;
      setMessage("Tracking is on. Today's steps are synced to your account.");
    } catch (error) {
      setIsError(true);
      setMessage(`Steps are showing, but sync failed: ${error instanceof Error ? error.message : "Please try again."}`);
    } finally {
      setStarting(false);
    }
  }

  refreshForDate.current = (onResume = false) => {
    const currentDate = activeDate.current;
    const dayChanged = currentDate !== null && currentDate !== localDateKey(new Date());
    if (currentDate && (dayChanged || (onResume && tracking)) && !startingRef.current) {
      setMessage(dayChanged ? "A new day started. Refreshing today's step count." : "Refreshing your step count.");
      void startTracking();
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>TODAY'S ACTIVITY</Text>
      <Text style={styles.count}>{steps === null ? "--" : steps.toLocaleString()}</Text>
      <Text style={styles.label}>steps tracked today</Text>
      <Text style={isError ? styles.error : styles.message} accessibilityRole={isError ? "alert" : "text"}>{message}</Text>
      <Pressable
        style={[styles.button, (starting || (tracking && !isError)) && styles.disabled]}
        onPress={() => void (tracking ? retrySync() : startTracking())}
        disabled={starting || (tracking && !isError)}
      >
        <Text style={styles.buttonText}>
          {starting ? "Working..." : tracking && isError ? "Retry step sync" : tracking ? "Step tracking active" : steps === null ? "Enable step tracking" : "Try again"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: "100%", maxWidth: 440, padding: 28, borderRadius: 22, backgroundColor: "#fff", alignItems: "center", gap: 10 },
  eyebrow: { color: "#167a55", fontSize: 12, fontWeight: "800", letterSpacing: 1.2 },
  count: { color: "#15251f", fontSize: 58, fontWeight: "800", marginTop: 10 },
  label: { color: "#66766e", fontSize: 16, marginBottom: 8 },
  message: { color: "#66766e", textAlign: "center", lineHeight: 21 },
  error: { color: "#9e3029", textAlign: "center", lineHeight: 21 },
  button: { width: "100%", minHeight: 50, borderRadius: 11, backgroundColor: "#167a55", justifyContent: "center", alignItems: "center", marginTop: 8 },
  disabled: { opacity: 0.65 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
