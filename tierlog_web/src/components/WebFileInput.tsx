import React from "react";
import { Platform, Text, View } from "react-native";

export function WebFileInput({
  label,
  accept,
  onFileSelect,
}: {
  label: string;
  accept: string;
  onFileSelect: (file: File | null) => void;
}) {
  if (Platform.OS !== "web") {
    return null;
  }

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: "#818cf8", fontSize: 12, fontWeight: "800", marginBottom: 8, textTransform: "uppercase" }}>{label}</Text>
      <input
        type="file"
        accept={accept}
        onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
        style={{
          width: "100%",
          color: "#e5e7eb",
          backgroundColor: "#020617",
          border: "1px solid #1e293b",
          borderRadius: 14,
          padding: 12,
        }}
      />
    </View>
  );
}
