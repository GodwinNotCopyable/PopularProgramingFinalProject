import React, { useState } from "react";
import { Text } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { Button, Card, Field, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";
import type { User } from "@/src/types";

export default function AIGatewayScreen() {
  const { api, user, setUser } = useAuth();
  const [openaiKey, setOpenaiKey] = useState(user?.openai_key ?? "");
  const [geminiKey, setGeminiKey] = useState(user?.gemini_key ?? "");
  const [anthropicKey, setAnthropicKey] = useState(user?.anthropic_key ?? "");
  const [nvidiaKey, setNvidiaKey] = useState(user?.nvidia_key ?? "");
  const [preferredModel, setPreferredModel] = useState(user?.preferred_model ?? "default");
  const [redeemCode, setRedeemCode] = useState("");
  const [message, setMessage] = useState("");

  const save = async () => {
    try {
      const response = await api<{ user: User; message: string }>("/settings/ai-gateway", {
        method: "PATCH",
        body: JSON.stringify({
          openai_key: openaiKey,
          gemini_key: geminiKey,
          anthropic_key: anthropicKey,
          nvidia_key: nvidiaKey,
          preferred_model: preferredModel,
        }),
      });
      setUser(response.user);
      setMessage(response.message);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Gagal memperbarui AI Gateway");
    }
  };

  const redeem = async () => {
    try {
      const response = await api<{ user: User; message: string }>("/settings/ai-gateway/redeem", {
        method: "POST",
        body: JSON.stringify({ code: redeemCode }),
      });
      setUser(response.user);
      setMessage(response.message);
      setRedeemCode("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Redeem gagal");
    }
  };

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading title="AI Gateway" subtitle="Kelola provider key, model preference, dan aktivasi gateway tanpa Laravel." />
        <Card>
          <Field label="Preferred Model" value={preferredModel} onChangeText={setPreferredModel} />
          <Field label="OpenAI Key" value={openaiKey} onChangeText={setOpenaiKey} />
          <Field label="Gemini Key" value={geminiKey} onChangeText={setGeminiKey} />
          <Field label="Anthropic Key" value={anthropicKey} onChangeText={setAnthropicKey} />
          <Field label="NVIDIA Key" value={nvidiaKey} onChangeText={setNvidiaKey} />
          <Button title="Save AI settings" onPress={() => void save()} />
        </Card>

        <Card>
          <Field label="Redeem Code" value={redeemCode} onChangeText={setRedeemCode} />
          <Button title="Activate gateway" onPress={() => void redeem()} tone="secondary" />
          {message ? <Text style={{ color: "#cbd5e1", marginTop: 16 }}>{message}</Text> : null}
        </Card>
      </Page>
    </RequireAuth>
  );
}
