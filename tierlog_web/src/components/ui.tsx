import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export function Page({ children }: { children: React.ReactNode }) {
  return <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>{children}</ScrollView>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={styles.heading}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        placeholderTextColor="#6b7280"
        {...props}
        style={[styles.input, props.style]}
      />
    </View>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  tone = "primary",
}: {
  title: string;
  onPress?: () => void | Promise<void>;
  disabled?: boolean;
  tone?: "primary" | "secondary" | "danger";
}) {
  const background =
    tone === "secondary" ? "#111827" : tone === "danger" ? "#7f1d1d" : "#4f46e5";

  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.button, { backgroundColor: background, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function Badge({ text }: { text: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card style={{ flex: 1, minWidth: 220 }}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.stat}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#030712",
  },
  pageContent: {
    padding: 24,
    gap: 16,
  },
  card: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1f2937",
    borderRadius: 24,
    padding: 20,
  },
  heading: {
    color: "#f9fafb",
    fontSize: 34,
    fontWeight: "900",
  },
  subtitle: {
    color: "#94a3b8",
    marginTop: 8,
    lineHeight: 22,
  },
  label: {
    color: "#818cf8",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#020617",
    color: "#f8fafc",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    backgroundColor: "#312e81",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#c7d2fe",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  stat: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "900",
  },
});
