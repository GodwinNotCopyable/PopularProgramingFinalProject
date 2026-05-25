import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { Card, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";
import type { ConsultationLog } from "@/src/types";

export default function ArchiveScreen() {
  const { api } = useAuth();
  const [logs, setLogs] = useState<ConsultationLog[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ data: ConsultationLog[] }>("/logs")
      .then((response) => setLogs(response.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load archive"));
  }, [api]);

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading title="Archive" subtitle="Seluruh sesi konsultasi yang dapat diakses user aktif." />
        {error ? <Text style={{ color: "#fca5a5" }}>{error}</Text> : null}
        <Card>
          {logs.map((log) => (
            <View key={log.id} style={{ paddingVertical: 14, borderTopWidth: 1, borderColor: "#1f2937" }}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>{log.paper_filename}</Text>
              <Text style={{ color: "#94a3b8", marginTop: 4 }}>{new Date(log.created_at).toLocaleString()}</Text>
              <Text style={{ color: "#cbd5e1", marginTop: 8 }} numberOfLines={3}>{log.transcript_text}</Text>
            </View>
          ))}
          {!logs.length ? <Text style={{ color: "#94a3b8" }}>Belum ada arsip.</Text> : null}
        </Card>
      </Page>
    </RequireAuth>
  );
}
