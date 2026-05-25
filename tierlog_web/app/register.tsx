import { Redirect, router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button, Card, Field, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";

export default function RegisterScreen() {
  const { register, user } = useAuth();
  const [role, setRole] = useState<"student" | "lecturer">("student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    nim: "",
    lecturer_id: "1",
    prodi: "",
    thesis_title: "",
    nip: "",
    faculty: "",
    keahlian: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Redirect href="/dashboard" />;
  }

  const patch = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const handleRegister = async () => {
    setLoading(true);
    setError("");
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        nim: form.nim,
        lecturer_id: Number(form.lecturer_id),
        prodi: form.prodi,
        thesis_title: form.thesis_title,
        nip: form.nip,
        faculty: form.faculty,
        keahlian: form.keahlian,
      });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <Heading title="Register" subtitle="Buat akun mahasiswa atau dosen langsung ke backend Go baru." />
      <Card>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
          <Pressable onPress={() => setRole("student")} style={{ backgroundColor: role === "student" ? "#4f46e5" : "#0f172a", padding: 12, borderRadius: 12 }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>Student</Text>
          </Pressable>
          <Pressable onPress={() => setRole("lecturer")} style={{ backgroundColor: role === "lecturer" ? "#4f46e5" : "#0f172a", padding: 12, borderRadius: 12 }}>
            <Text style={{ color: "#fff", fontWeight: "800" }}>Lecturer</Text>
          </Pressable>
        </View>
        <Field label="Name" value={form.name} onChangeText={(value) => patch("name", value)} />
        <Field label="Email" autoCapitalize="none" value={form.email} onChangeText={(value) => patch("email", value)} />
        <Field label="Password" secureTextEntry value={form.password} onChangeText={(value) => patch("password", value)} />
        {role === "student" ? (
          <>
            <Field label="NIM" value={form.nim} onChangeText={(value) => patch("nim", value)} />
            <Field label="Lecturer ID" value={form.lecturer_id} onChangeText={(value) => patch("lecturer_id", value)} />
            <Field label="Program Studi" value={form.prodi} onChangeText={(value) => patch("prodi", value)} />
            <Field label="Thesis Title" value={form.thesis_title} onChangeText={(value) => patch("thesis_title", value)} />
          </>
        ) : (
          <>
            <Field label="NIP" value={form.nip} onChangeText={(value) => patch("nip", value)} />
            <Field label="Faculty" value={form.faculty} onChangeText={(value) => patch("faculty", value)} />
            <Field label="Keahlian" value={form.keahlian} onChangeText={(value) => patch("keahlian", value)} />
          </>
        )}
        {error ? <Text style={{ color: "#fca5a5", marginBottom: 16 }}>{error}</Text> : null}
        <Button title={loading ? "Creating..." : "Create account"} onPress={() => void handleRegister()} disabled={loading} />
      </Card>
    </Page>
  );
}
