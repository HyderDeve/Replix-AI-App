import "@/global.css";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import useAppTheme from "@/hooks/useAppTheme";
import { useSession } from "@/hooks/useSession";
import { ApiError, authApi } from "@/lib/api";

const inputClass =
  "bg-card font-sans text-[15px] text-foreground dark:bg-[#1b2647] dark:text-[#f3f5fb]";

const MIN_PASSWORD = 8; // backend: password min_length=8
const MAX_NAME = 50; // backend: first_name / last_name / username max_length=50

// The backend also wants a username. The form does not ask for one: it is the part of the email before the "@".
const usernameFrom = (email: string) => email.split("@")[0].slice(0, MAX_NAME);

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const Signup = () => {
  const router = useRouter();
  const { status } = useSession();
  const { background, isDark, toggleTheme } = useAppTheme();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  if (status === "signedIn") return <Redirect href="/(tabs)" />;

  const placeholderColor = isDark ? "#6f7ba0" : "#9aa5bd";

  const goToLogin = () => (router.canGoBack() ? router.back() : router.replace("/(auth)/sign-in"));

  const validate = (): string | null => {
    if (!firstName.trim() || !lastName.trim()) return "Enter your first and last name.";
    if (!looksLikeEmail(email.trim())) return "Enter a valid email address.";
    if (password.length < MIN_PASSWORD) return `Your password needs at least ${MIN_PASSWORD} characters.`;
    if (password !== confirm) return "The passwords don't match.";
    return null;
  };

  const canSubmit = !busy && firstName.trim() !== "" && lastName.trim() !== "" && email.trim() !== "" && password !== "";

  // POST /auth/signup
  const submit = async () => {
    const problem = validate();
    if (problem) return setError(problem);

    setBusy(true);
    setError(null);
    try {
      const cleanEmail = email.trim();
      await authApi.signup({
        username: usernameFrom(cleanEmail),
        email: cleanEmail,
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      });
      setCreatedEmail(cleanEmail);
    } catch (e) {
      setError(ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  // POST /auth/resend-verification
  const resend = async () => {
    if (!createdEmail) return;
    try {
      const res = await authApi.resendVerification(createdEmail);
      Alert.alert("Email sent", res.message);
    } catch (e) {
      Alert.alert("Couldn't send the email", ApiError.from(e).userMessage);
    }
  };

  if (createdEmail) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: background }]}>
        <View style={styles.content}>
          <Text className="font-sans-extrabold text-[30px] text-primary-dark dark:text-[#f3f5fb]">Check your email</Text>
          <Text style={styles.subtitle} className="font-sans text-[14px] text-muted-foreground dark:text-[#a9b3cc]">
            We sent a verification link to {createdEmail}. Open it to activate your account, then sign in.
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to sign in"
            onPress={() => router.replace("/(auth)/sign-in")}
            style={styles.button}
            className="bg-primary-dark active:opacity-80"
          >
            <Text className="font-sans-bold text-sm text-on-dark">Back to sign in</Text>
          </Pressable>

         <Pressable
            accessibilityRole="button"
            accessibilityLabel="Resend verification email"
            onPress={resend}
            style={styles.link}
          >
            <Text className="font-sans-semibold text-sm text-primary dark:text-[#8fb4ff]">Resend the email</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Text className="font-sans-extrabold text-[30px] text-primary-dark dark:text-[#f3f5fb]">Create an account</Text>
          <Text style={styles.subtitle} className="font-sans text-[13px] text-muted-foreground dark:text-[#a9b3cc]">
            Start creating with Replix AI.
          </Text>

          <View style={styles.row}>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First name"
              placeholderTextColor={placeholderColor}
              maxLength={MAX_NAME}
              autoCapitalize="words"
              textContentType="givenName"
              style={[styles.input, styles.half]}
              className={inputClass}
            />
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last name"
              placeholderTextColor={placeholderColor}
              maxLength={MAX_NAME}
              autoCapitalize="words"
              textContentType="familyName"
              style={[styles.input, styles.half]}
              className={inputClass}
            />
          </View>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={placeholderColor}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            style={[styles.input, styles.gap]}
            className={inputClass}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={`Password (min. ${MIN_PASSWORD} characters)`}
            placeholderTextColor={placeholderColor}
            secureTextEntry
            textContentType="newPassword"
            style={[styles.input, styles.gap]}
            className={inputClass}
          />
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Confirm password"
            placeholderTextColor={placeholderColor}
            secureTextEntry
            textContentType="newPassword"
            onSubmitEditing={canSubmit ? submit : undefined}
            style={styles.input}
            className={inputClass}
          />

          {error ? (
            <Text style={styles.error} className="font-sans text-[13px] text-destructive">
              {error}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create account"
            disabled={!canSubmit}
            onPress={submit}
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            className="bg-primary-dark active:opacity-80"
          >
            {busy ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="font-sans-bold text-sm text-on-dark">Create account</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="I already have an account"
            disabled={busy}
            onPress={goToLogin}
            style={styles.link}
          >
            <Text className="font-sans-semibold text-sm text-primary dark:text-[#8fb4ff]">I already have an account</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 32 },
  subtitle: { marginTop: 4, marginBottom: 24 },
  row: { flexDirection: "row", gap: 12, marginBottom: 20 },
  half: { flex: 1 },
  input: { height: 52, borderRadius: 16, paddingHorizontal: 16 },
  gap: { marginBottom: 20 },
  error: { marginTop: 12 },
  button: {
    height: 52,
    marginTop: 20,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.5 },
  link: { alignSelf: "center", marginTop: 16, paddingVertical: 8, paddingHorizontal: 12 },
});

export default Signup;
