import { router, usePathname } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/src/providers/AuthProvider";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/consultations", label: "Consultation" },
  { href: "/archive", label: "Archive" },
  { href: "/settings/profile", label: "Profile" },
  { href: "/settings/security", label: "Security" },
  { href: "/settings/ai-gateway", label: "AI Gateway" },
] as const;

export function NavBar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <View style={styles.wrap}>
      <View style={styles.left}>
        <Text style={styles.brand}>TierLog Neural Web</Text>
        <Text style={styles.meta}>{user?.name} • {user?.role}</Text>
      </View>
      <View style={styles.right}>
        {links.map((link) => (
          <Pressable key={link.href} onPress={() => router.push(link.href)} style={[styles.link, pathname === link.href && styles.linkActive]}>
            <Text style={styles.linkText}>{link.label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => void logout()} style={[styles.link, styles.logout]}>
          <Text style={styles.linkText}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1f2937",
    borderRadius: 24,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  left: {
    gap: 4,
  },
  brand: {
    color: "#f8fafc",
    fontSize: 20,
    fontWeight: "900",
  },
  meta: {
    color: "#94a3b8",
  },
  right: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  link: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#0f172a",
  },
  linkActive: {
    backgroundColor: "#312e81",
  },
  logout: {
    backgroundColor: "#7f1d1d",
  },
  linkText: {
    color: "#e5e7eb",
    fontWeight: "700",
  },
});
