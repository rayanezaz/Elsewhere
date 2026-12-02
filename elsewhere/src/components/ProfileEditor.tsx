import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { MAX_PROFILE_PHOTO_LENGTH, type LocalProfile } from "../core/profile";
import { C, s } from "../theme";
import ProfileAvatar from "./ProfileAvatar";

export default function ProfileEditor({ initial, onSave, onCancel, setup = false }: {
  initial: LocalProfile; onSave: (profile: LocalProfile) => void; onCancel: () => void; setup?: boolean;
}) {
  const [name, setName] = useState(initial.name === "You" ? "" : initial.name);
  const [photo, setPhoto] = useState(initial.photo);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const picking = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  async function pickPhoto() {
    if (picking.current) return;
    picking.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 1 });
      if (result.canceled || !mounted.current) return;
      const asset = result.assets[0];
      const side = Math.min(asset.width, asset.height);
      const context = ImageManipulator.manipulate(asset.uri);
      context.crop({ originX: (asset.width - side) / 2, originY: (asset.height - side) / 2, width: side, height: side });
      context.resize({ width: 256, height: 256 });
      const rendered = await context.renderAsync();
      try {
        const image = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
        const uri = image.base64 ? `data:image/jpeg;base64,${image.base64}` : "";
        if (!uri || uri.length > MAX_PROFILE_PHOTO_LENGTH) throw new Error("Photo too large");
        if (mounted.current) setPhoto(uri);
      } finally {
        rendered.release();
        context.release();
      }
    } catch {
      if (mounted.current) setError("Couldn’t use that photo. Try another image.");
    } finally {
      picking.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return <View style={{ gap: 16 }}>
    <Text style={s.muted}>Your name and photo stay on this device.</Text>
    <View style={{ alignItems: "center", gap: 12 }}>
      <ProfileAvatar profile={{ name: name.trim() || "You", photo }} />
      <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy }} onPress={pickPhoto} style={{ padding: 12 }}>
        <Text style={[s.text, { color: C.green }]}>{busy ? "Preparing photo…" : "Choose photo"}</Text>
      </Pressable>
      {busy && <ActivityIndicator color={C.green} />}
      {photo && <Pressable accessibilityRole="button" disabled={busy} onPress={() => setPhoto(null)} style={{ padding: 12 }}>
        <Text style={s.muted}>Remove photo</Text>
      </Pressable>}
    </View>
    <Text style={s.text}>Name</Text>
    <TextInput accessibilityLabel="Profile name" value={name} onChangeText={setName} maxLength={60}
      placeholder="Your name" placeholderTextColor={C.muted} autoCapitalize="words"
      style={[s.input, { backgroundColor: C.surface, borderRadius: 12, padding: 14 }]} />
    {!!error && <Text accessibilityRole="alert" style={s.muted}>{error}</Text>}
    <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy }}
      onPress={() => {
        if (!setup && !name.trim()) { setError("Enter a name before saving."); return; }
        onSave({ name: name.trim() || "You", photo });
      }} style={{ padding: 16, borderRadius: 14, alignItems: "center", backgroundColor: C.green, opacity: busy ? 0.5 : 1 }}>
      <Text style={[s.text, { color: C.greenInk }]}>{setup ? "Continue to Discover" : "Save profile"}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={onCancel} style={{ padding: 14, alignItems: "center" }}>
      <Text style={s.text}>{setup ? "Back" : "Cancel"}</Text>
    </Pressable>
  </View>;
}
