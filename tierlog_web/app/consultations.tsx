import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { WebFileInput } from "@/src/components/WebFileInput";
import { Badge, Button, Card, Heading, Page } from "@/src/components/ui";
import { API_URL } from "@/src/lib/config";
import { useAuth } from "@/src/providers/AuthProvider";
import type { ConsultationLog, FeedbackItem } from "@/src/types";

type ChatMessage = {
  role: string;
  content: string;
};

export default function ConsultationsScreen() {
  const { api, accessToken, user } = useAuth();
  const [logs, setLogs] = useState<ConsultationLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ConsultationLog | null>(null);
  const [paperFile, setPaperFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [chatQuery, setChatQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const socketRef = useRef<WebSocket | null>(null);

  const appendChat = (message: ChatMessage) => {
    setChatHistory((current) => {
      const last = current[current.length - 1];
      if (last && last.role === message.role && last.content === message.content) {
        return current;
      }
      return [...current, message];
    });
  };

  const loadLogs = async () => {
    const response = await api<{ data: ConsultationLog[] }>("/consultations");
    setLogs(response.data);
    if (!selectedLog && response.data.length > 0) {
      setSelectedLog(response.data[0]);
    }
  };

  useEffect(() => {
    void loadLogs().catch((err) => setError(err instanceof Error ? err.message : "Failed to load consultations"));
  }, []);

  useEffect(() => {
    if (!accessToken || !selectedLog) {
      return;
    }

    const socket = new WebSocket(`${API_URL.replace("http", "ws")}/ws?token=${accessToken}`);
    socketRef.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({ action: "subscribe", room: `consultation.${selectedLog.id}` }));
    };

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data) as { event: string; data: any };
      if (payload.event === "feedback.status-updated") {
        setLogs((current) =>
          current.map((log) =>
            log.id !== payload.data.log_id
              ? log
              : {
                  ...log,
                  feedback_items: log.feedback_items.map((item) =>
                    item.id === payload.data.feedback_id ? { ...item, status: payload.data.status } : item
                  ),
                }
          )
        );
      }
      if (payload.event === "chat.message") {
        appendChat({ role: payload.data.role, content: payload.data.content });
      }
    };

    return () => {
      socket.close();
    };
  }, [accessToken, selectedLog?.id]);

  const selected = useMemo(
    () => logs.find((log) => log.id === selectedLog?.id) ?? selectedLog,
    [logs, selectedLog]
  );

  const uploadConsultation = async () => {
    if (!paperFile || !audioFile) {
      setError("Pilih file paper dan audio terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("paper", paperFile);
      body.append("audio", audioFile);
      await api("/consultations", { method: "POST", body, headers: {}, });
      setPaperFile(null);
      setAudioFile(null);
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const sendChat = async () => {
    if (!selected || !chatQuery.trim()) {
      return;
    }

    const draft = chatQuery;
    appendChat({ role: "user", content: draft });
    setChatQuery("");
    try {
      const response = await api<{ ai_response: string }>("/consultations/chat", {
        method: "POST",
        body: JSON.stringify({ log_id: selected.id, query: draft }),
      });
      appendChat({ role: "ai", content: response.ai_response });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat failed");
    }
  };

  const updateStatus = async (item: FeedbackItem, status: FeedbackItem["status"]) => {
    try {
      await api(`/consultations/feedback/${item.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, log_id: selected?.id }),
      });
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed");
    }
  };

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading title="Consultation Workspace" subtitle="Workspace 3 panel baru untuk upload, feedback review, dan Oracle chat." />
        {error ? <Text style={{ color: "#fca5a5" }}>{error}</Text> : null}

        <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
          <Card style={{ flex: 1, minWidth: 280 }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 20, marginBottom: 16 }}>Upload New Consultation</Text>
            <WebFileInput label="Paper (.docx)" accept=".docx" onFileSelect={setPaperFile} />
            <WebFileInput label="Audio (.mp3/.wav/.m4a)" accept="audio/*" onFileSelect={setAudioFile} />
            <Button title={loading ? "Processing..." : "Sync Neural Link"} onPress={() => void uploadConsultation()} disabled={loading || user?.role !== "student"} />
          </Card>

          <Card style={{ flex: 1.2, minWidth: 320 }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 20, marginBottom: 16 }}>Archive</Text>
            {logs.map((log) => (
              <Pressable key={log.id} onPress={() => setSelectedLog(log)} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: "#1f2937" }}>
                <Text style={{ color: selected?.id === log.id ? "#c7d2fe" : "#e5e7eb", fontWeight: "800" }}>{log.paper_filename}</Text>
                <Text style={{ color: "#94a3b8", marginTop: 4 }}>{new Date(log.created_at).toLocaleString()}</Text>
              </Pressable>
            ))}
          </Card>

          <Card style={{ flex: 2, minWidth: 380 }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 20, marginBottom: 16 }}>Feedback + Oracle</Text>
            {selected ? (
              <>
                <Text style={{ color: "#e5e7eb", marginBottom: 16 }}>{selected.paper_filename}</Text>
                <View style={{ gap: 12 }}>
                  {selected.feedback_items.map((item) => (
                    <View key={item.id} style={{ borderWidth: 1, borderColor: "#1f2937", borderRadius: 18, padding: 14 }}>
                      <Badge text={`${item.category} • ${item.status}`} />
                      <Text style={{ color: "#e5e7eb", marginTop: 10, marginBottom: 12 }}>{item.content}</Text>
                      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                        {user?.role === "student" ? (
                          <>
                            <Button title="Mark Fixed" onPress={() => void updateStatus(item, "Fixed")} tone="secondary" />
                            <Button title="Reset Pending" onPress={() => void updateStatus(item, "Pending")} tone="secondary" />
                          </>
                        ) : (
                          <Button title="Validate" onPress={() => void updateStatus(item, "Validated")} />
                        )}
                      </View>
                    </View>
                  ))}
                </View>

                <View style={{ marginTop: 24, borderTopWidth: 1, borderColor: "#1f2937", paddingTop: 20 }}>
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 18, marginBottom: 12 }}>Oracle Chat</Text>
                  <View style={{ gap: 8, marginBottom: 12 }}>
                    {chatHistory.map((message, index) => (
                      <View key={`${message.role}-${index}`} style={{ backgroundColor: message.role === "user" ? "#312e81" : "#0f172a", padding: 12, borderRadius: 14 }}>
                        <Text style={{ color: "#94a3b8", fontSize: 11, fontWeight: "800", textTransform: "uppercase" }}>{message.role}</Text>
                        <Text style={{ color: "#fff", marginTop: 6 }}>{message.content}</Text>
                      </View>
                    ))}
                  </View>
                  <TextInput
                    value={chatQuery}
                    onChangeText={setChatQuery}
                    placeholder="Communicate with Oracle..."
                    placeholderTextColor="#64748b"
                    style={{ backgroundColor: "#020617", borderWidth: 1, borderColor: "#1e293b", borderRadius: 14, color: "#fff", paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12 }}
                  />
                  <Button title="Send" onPress={() => void sendChat()} />
                </View>
              </>
            ) : (
              <Text style={{ color: "#94a3b8" }}>Pilih satu sesi konsultasi untuk melihat feedback dan chat.</Text>
            )}
          </Card>
        </View>
      </Page>
    </RequireAuth>
  );
}
