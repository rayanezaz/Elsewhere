import React from "react";
import { Image, Text, View } from "react-native";
import { C, fonts } from "../theme";
import { type LocalProfile } from "../core/profile";

export default function ProfileAvatar({ profile, size = 104 }: { profile: LocalProfile; size?: number }) {
  const style = { width: size, height: size, borderRadius: size / 2 };
  if (profile.photo) return <Image source={{ uri: profile.photo }} accessibilityLabel="Your profile photo"
    style={style} resizeMode="cover" />;
  const initials = profile.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <View accessibilityLabel="Profile initials" style={[style, { backgroundColor: C.green, alignItems: "center", justifyContent: "center" }]}>
    <Text style={{ color: C.greenInk, fontFamily: fonts.bold, fontSize: size / 3 }}>{initials}</Text>
  </View>;
}
