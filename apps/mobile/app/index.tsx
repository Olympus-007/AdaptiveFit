import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Session } from "@supabase/supabase-js";
import SignInScreen from "@/features/auth/sign-in-screen";
import StepTracker from "@/features/steps/step-tracker";
import WorkoutLogger from "@/features/workout-logger";
import { supabase } from "@/lib/supabase";

export default function HomeScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase?.auth.signOut();
  }

  return (
    <SafeAreaView style={styles.screen}>
      {loading ? <ActivityIndicator size="large" color="#167a55" /> : session ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.brand}>AdaptiveFit</Text>
            <Pressable onPress={() => void signOut()}><Text style={styles.signOut}>Sign out</Text></Pressable>
          </View>
          <Text style={styles.title}>Your daily steps</Text>
          <Text style={styles.subtitle}>Small steps add up. Keep AdaptiveFit open to track today's movement.</Text>
          <StepTracker userId={session.user.id} />
          <WorkoutLogger userId={session.user.id} />
        </ScrollView>
      ) : <SignInScreen />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f2f7f3", justifyContent: "center", alignItems: "center", padding: 22 },
  content: { width: "100%", maxWidth: 480, alignSelf: "center", gap: 24, paddingVertical: 22 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { color: "#167a55", fontSize: 21, fontWeight: "800" },
  signOut: { color: "#66766e", fontWeight: "700", padding: 8 },
  title: { color: "#15251f", fontSize: 30, fontWeight: "800" },
  subtitle: { color: "#66766e", fontSize: 16, lineHeight: 23, marginTop: -16 },
});
