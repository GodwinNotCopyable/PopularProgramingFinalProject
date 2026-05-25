import React, { useState } from "react";
import { Text } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { Button, Card, Field, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";

export default function SecurityScreen() {
  const { api } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const save = async () => {
    try {
      const response = await api<{ message: string }>("/settings/password", {
        method: "PUT",
        body: JSON.stringify({ current_password: currentPassword, password }),
      });
      setMessage(response.message);
      setCurrentPassword("");
      setPassword("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Gagal memperbarui password");
    }
  };

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading title="Security" subtitle="Migrasi pertama hanya mempertahankan password flow tanpa email verification dan 2FA." />
        <Card>
          <Field label="Current Password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
          <Field label="New Password" value={password} onChangeText={setPassword} secureTextEntry />
          {message ? <Text style={{ color: "#cbd5e1", marginBottom: 16 }}>{message}</Text> : null}
          <Button title="Update password" onPress={() => void save()} />
        </Card>
      </Page>
    </RequireAuth>
  );
}
