export type LocalProfile = { name: string; photo: string | null };
export const MAX_PROFILE_PHOTO_LENGTH = 500_000;

export function parseProfile(value: unknown): LocalProfile {
  const profile = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    name: typeof profile.name === "string" ? profile.name.trim().slice(0, 60) || "You" : "You",
    photo: typeof profile.photo === "string" && profile.photo.length <= MAX_PROFILE_PHOTO_LENGTH &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(profile.photo) ? profile.photo : null,
  };
}
