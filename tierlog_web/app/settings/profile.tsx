import React, { useState } from "react";
import { Text } from "react-native";

import { NavBar } from "@/src/components/NavBar";
import { RequireAuth } from "@/src/components/RequireAuth";
import { Button, Card, Field, Heading, Page } from "@/src/components/ui";
import { useAuth } from "@/src/providers/AuthProvider";
import type { User } from "@/src/types";

export default function ProfileScreen() {
  const { api, user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [nim, setNim] = useState(user?.student?.nim ?? "");
  const [prodi, setProdi] = useState(user?.student?.prodi ?? "");
  const [thesisTitle, setThesisTitle] = useState(user?.student?.thesis_title ?? "");
  const [lecturerId, setLecturerId] = useState(String(user?.student?.lecturer_id ?? ""));
  const [nip, setNip] = useState(user?.lecturer?.nip ?? "");
  const [faculty, setFaculty] = useState(user?.lecturer?.faculty ?? "");
  const [keahlian, setKeahlian] = useState(user?.lecturer?.keahlian ?? "");
  const [message, setMessage] = useState("");

  const save = async () => {
    try {
      const response = await api<{ user: User; message: string }>("/settings/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          email,
          nim,
          prodi,
          thesis_title: thesisTitle,
          lecturer_id: lecturerId ? Number(lecturerId) : 0,
          nip,
          faculty,
          keahlian,
        }),
      });
      setUser(response.user);
      setMessage(response.message);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Gagal menyimpan profil");
    }
  };

  return (
    <RequireAuth>
      <Page>
        <NavBar />
        <Heading title="Profile Settings" subtitle="Editor profil user, mahasiswa, dan dosen kini langsung ke endpoint Go." />
        <Card>
          <Field label="Name" value={name} onChangeText={setName} />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
          {user?.role === "student" ? (
            <>
              <Field label="NIM" value={nim} onChangeText={setNim} />
              <Field label="Program Studi" value={prodi} onChangeText={setProdi} />
              <Field label="Thesis Title" value={thesisTitle} onChangeText={setThesisTitle} />
              <Field label="Lecturer ID" value={lecturerId} onChangeText={setLecturerId} />
            </>
          ) : (
            <>
              <Field label="NIP" value={nip} onChangeText={setNip} />
              <Field label="Faculty" value={faculty} onChangeText={setFaculty} />
              <Field label="Keahlian" value={keahlian} onChangeText={setKeahlian} />
            </>
          )}
          {message ? <Text style={{ color: "#cbd5e1", marginBottom: 16 }}>{message}</Text> : null}
          <Button title="Save profile" onPress={() => void save()} />
        </Card>
      </Page>
    </RequireAuth>
  );
}
