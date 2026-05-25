import { Redirect, router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";

import { Card, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";

export default function WelcomeScreen() {
  const { user } = useAuth();

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <Page>
      <Heading
        title="TierLog Rebuilt for Go + React Native Web"
        subtitle="Satu frontend web baru berbasis Expo Router dan satu backend Go untuk auth, consultation, AI, dan realtime."
      />

      <Card>
        <Text style={{ color: "#e5e7eb", lineHeight: 24, marginBottom: 20 }}>
          Migrasi ini mempertahankan alur dashboard, consultation workspace, profile settings, dan AI gateway,
          tetapi sekarang semua request langsung ke backend Go.
        </Text>
        <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
          <Pressable onPress={() => router.push("/login")} style={{ backgroundColor: "#4f46e5", paddingHorizontal: 18, paddingVertical: 14, borderRadius: 14 }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>Login</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/register")} style={{ backgroundColor: "#111827", paddingHorizontal: 18, paddingVertical: 14, borderRadius: 14 }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>Register</Text>
          </Pressable>
        </View>
      </Card>
    </Page>
  );
}
