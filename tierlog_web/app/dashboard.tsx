import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { Card, Heading, Page, StatCard } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";
import type { DashboardStats } from "@/src/types";

export default function DashboardScreen() {
  const { api, user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<DashboardStats>("/dashboard/stats")
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load stats"));
  }, [api]);

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading
          title={user?.role === "lecturer" ? "Lecturer Dashboard" : "Student Dashboard"}
          subtitle="Metrik konsultasi, feedback, dan progres kini dilayani langsung dari backend Go."
        />

        {error ? (
          <Card>
            <Text style={{ color: "#fca5a5" }}>{error}</Text>
          </Card>
        ) : null}

        <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
          <StatCard label="Consultations" value={stats?.total_consultations ?? "-"} />
          <StatCard label="Pending Feedback" value={stats?.pending_feedback ?? "-"} />
          <StatCard label="Completion" value={stats ? `${stats.completion_rate}%` : "-"} />
          <StatCard label={user?.role === "lecturer" ? "Students" : "Draft Count"} value={user?.role === "lecturer" ? stats?.student_count ?? "-" : stats?.draft_count ?? "-"} />
        </View>

        <Card>
          <Text style={{ color: "#f8fafc", fontSize: 22, fontWeight: "900", marginBottom: 12 }}>Upcoming Quests</Text>
          {stats?.upcoming_quests?.length ? (
            stats.upcoming_quests.map((item) => (
              <View key={item.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: "#1f2937" }}>
                <Text style={{ color: "#818cf8", fontSize: 12, fontWeight: "800", textTransform: "uppercase" }}>
                  {item.category} • {item.status}
                </Text>
                <Text style={{ color: "#e5e7eb", marginTop: 8 }}>{item.content}</Text>
              </View>
            ))
          ) : (
            <Text style={{ color: "#94a3b8" }}>Belum ada feedback pending.</Text>
          )}
        </Card>
      </Page>
    </RequireAuth>
  );
}
