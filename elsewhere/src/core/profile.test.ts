import test from "node:test";
import assert from "node:assert/strict";
import { parseProfile, MAX_PROFILE_PHOTO_LENGTH } from "./profile";
import { createFreshState, parseStoredState } from "./storage";

test("stores without profiles gain a neutral identity without losing personal data", () => {
  const { profile, ...old } = createFreshState();
  old.saved = ["sloma"];
  const restored = parseStoredState(JSON.stringify(old));
  assert.deepEqual(restored.profile, { name: "You", photo: null });
  assert.deepEqual(restored.saved, ["sloma"]);
});

test("profile name and photo survive reload and photo removal", () => {
  const state = createFreshState();
  state.profile = { name: "  Rayan  ", photo: "data:image/jpeg;base64,/9j/" };
  const restored = parseStoredState(JSON.stringify(state));
  assert.deepEqual(restored.profile, { name: "Rayan", photo: state.profile.photo });
  restored.profile.photo = null;
  assert.equal(parseStoredState(JSON.stringify(restored)).profile.photo, null);
});

test("invalid profile fields recover without blocking the rest of the store", () => {
  assert.deepEqual(parseProfile({ name: "   ", photo: "file:///temporary.jpg" }), { name: "You", photo: null });
  assert.deepEqual(parseProfile({ name: 42, photo: {} }), { name: "You", photo: null });
  assert.equal(parseProfile({ photo: "data:image/jpeg;base64," + "A".repeat(MAX_PROFILE_PHOTO_LENGTH) }).photo, null);
  assert.equal(parseProfile({ name: "A".repeat(100) }).name.length, 60);
});
