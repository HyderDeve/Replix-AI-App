import "@/global.css";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ThemeToggle from "@/components/ThemeToggle";
import useAppTheme from "@/hooks/useAppTheme";
import { useSession } from "@/hooks/useSession";
import { ApiError } from "@/lib/api";

// Colors and fonts come from the NativeWind classes; sizes, spacing and centering are plain
// styles, so the layout does not depend on className being applied to a wrapper component.
const inputClass =
  "bg-card font-sans text-[15px] text-foreground dark:bg-[#1b2647] dark:text-[#f3f5fb]";

const Login = () => {
  const router = useRouter();
  const { status, signIn } = useSession();
  const { background, isDark, toggleTheme } = useAppTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "signedIn") return <Redirect href="/(tabs)" />;

  const canSubmit = email.trim().length > 0 && password.length > 0 && !busy;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (e) {
      setError(ApiError.from(e).userMessage);
    } finally {
      setBusy(false);
    }
  };

  const placeholderColor = isDark ? "#6f7ba0" : "#9aa5bd";

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: background }]}>
      <View style={styles.topBar}>
        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Text className="font-sans-extrabold text-[30px] text-primary-dark dark:text-[#f3f5fb]">Welcome back</Text>
          <Text
            style={styles.subtitle}
            className="font-sans text-[13px] text-muted-foreground dark:text-[#a9b3cc]"
          >
            Sign in to your Replix AI account.
          </Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={placeholderColor}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            style={[styles.input, styles.inputGap]}
            className={inputClass}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={placeholderColor}
            secureTextEntry
            textContentType="password"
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
            accessibilityLabel="Sign in"
            disabled={!canSubmit}
            onPress={submit}
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            className="bg-primary-dark active:opacity-80"
          >
            {busy ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="font-sans-bold text-sm text-on-dark">Sign in</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Create an account"
            disabled={busy}
            onPress={() => router.push("/(auth)/sign-up")}
            style={styles.link}
          >
            <Text className="font-sans-semibold text-sm text-primary dark:text-[#8fb4ff]">Create an Account</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { alignItems: "flex-end", paddingHorizontal: 24, paddingTop: 12 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 32 },
  subtitle: { marginTop: 4, marginBottom: 24 },
  input: { height: 52, borderRadius: 16, paddingHorizontal: 16 },
  inputGap: { marginBottom: 20 },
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

export default Login;