import { useState, type FormEvent } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase } from "@/lib/supabase";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSignIn(event?: FormEvent) {
    event?.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMessage(error.message);
    setBusy(false);
  }

  if (!supabase) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>Connect AdaptiveFit</Text>
        <Text style={styles.body}>Add your Supabase URL and publishable key to apps/mobile/.env, then restart Expo.</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.brand}>AdaptiveFit</Text>
      <Text style={styles.title}>Sign in to move with AdaptiveFit</Text>
      <Text style={styles.body}>Track your steps and log workouts with the same account you use on the AdaptiveFit website.</Text>
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" />
      <Pressable style={[styles.button, busy && styles.disabled]} onPress={() => void handleSignIn()} disabled={busy || !email || !password}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </Pressable>
      {message ? <Text style={styles.error} accessibilityRole="alert">{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: "100%", maxWidth: 440, padding: 28, borderRadius: 22, backgroundColor: "#fff", gap: 14 },
  brand: { color: "#167a55", fontSize: 18, fontWeight: "800" },
  title: { color: "#15251f", fontSize: 26, fontWeight: "800" },
  body: { color: "#66766e", fontSize: 15, lineHeight: 22 },
  input: { borderWidth: 1, borderColor: "#d6e1da", borderRadius: 11, padding: 14, color: "#15251f", fontSize: 16 },
  button: { minHeight: 50, borderRadius: 11, backgroundColor: "#167a55", justifyContent: "center", alignItems: "center", marginTop: 4 },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  error: { color: "#9e3029", lineHeight: 21 },
});
