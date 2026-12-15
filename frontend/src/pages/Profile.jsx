import { useRef, useState } from "react";

import { getApiErrorMessage } from "../services/api.js";
import { useReaderAuth } from "../context/useReaderAuth.js";
import {
  updateReaderProfile,
  uploadReaderAvatar,
} from "../services/userService.js";

function Profile() {
  const { user, logout, checkSession } = useReaderAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);

  async function handleNameSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await updateReaderProfile({ name });
      await checkSession();
      setSuccess("Profile updated.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update your profile."));
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");
    setUploading(true);

    try {
      await uploadReaderAvatar(file);
      await checkSession();
      setSuccess("Avatar updated.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not upload avatar."));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleLogout() {
    await logout();
  }

  if (!user) return null;

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <section className="border border-border bg-surface px-7 py-9 sm:px-10">
        <p className="text-xs uppercase tracking-[0.22em] text-accent">
          Reader account
        </p>
        <h1 className="mt-4 font-serif text-3xl text-ink">
          Your profile
        </h1>

        <div className="mt-6 flex items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-full border border-border bg-paper">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-serif text-xl text-accent">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? "Uploading…" : "Change avatar"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleNameSubmit}>
          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-2 h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={user.email}
              readOnly
              className="mt-2 h-11 w-full border border-border bg-paper/50 px-3 text-sm text-muted outline-none"
            />
          </div>

          {error && (
            <p className="text-sm text-accent" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-button px-6 py-3 text-sm font-semibold text-buttonText transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-8 text-sm text-muted hover:text-accent"
        >
          Sign out
        </button>
      </section>
    </main>
  );
}

export default Profile;
