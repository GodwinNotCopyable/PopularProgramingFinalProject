import { Redirect, router } from "expo-router";
import React, { useState } from "react";
import { Text } from "react-native";

import { Button, Card, Field, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";

export default function LoginScreen() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await login({ email, password });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <Heading title="Login" subtitle="Masuk ke Neural Workspace baru yang ditenagai backend Go sepenuhnya." />
      <Card>
        <Field label="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <Field label="Password" secureTextEntry value={password} onChangeText={setPassword} />
        {error ? <Text style={{ color: "#fca5a5", marginBottom: 16 }}>{error}</Text> : null}
        <Button title={loading ? "Signing in..." : "Login"} onPress={() => void handleLogin()} disabled={loading} />
      </Card>
    </Page>
  );
}
