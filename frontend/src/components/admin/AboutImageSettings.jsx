import { useEffect, useState } from "react";
import { Image as ImageIcon, LoaderCircle, Save } from "lucide-react";

import { getApiErrorMessage } from "../../services/api.js";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/settingsService.js";
import { useSiteSettings } from "../../context/useSiteSettings.js";

const imageSlots = [
  {
    field: "aboutProfileImage",
    title: "Main profile image",
    description: "The portrait shown beside the About page introduction.",
    sectionLabel: "About page",
    requiresAlt: true,
  },
  {
    field: "aboutAdditionalImage",
    title: "Additional About image",
    description: "A secondary image displayed below the About introduction.",
    sectionLabel: "About page",
    requiresAlt: true,
  },
];

export function ImageSlotEditor({
  slot,
  image,
  assets,
  saving,
  onSave,
}) {
  const [assetId, setAssetId] = useState(image.assetId);
  const [alt, setAlt] = useState(image.alt);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const selectedAsset = assets.find((asset) => asset.id === assetId);
  const previewUrl = selectedAsset?.url || image.url;
  const hasChanges = assetId !== image.assetId || alt !== image.alt;

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (slot.requiresAlt && assetId && !alt.trim()) {
      setError("Add meaningful alternative text before saving.");
      return;
    }

    try {
      const updates = { assetId: assetId || null };
      if (slot.requiresAlt) {
        updates.alt = alt.trim();
      }
      const savedImage = await onSave(slot.field, updates);
      setAssetId(savedImage.assetId || "");
      setAlt(savedImage.alt || "");
      setNotice(assetId ? "Image updated." : "Image removed.");
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Could not save this image."));
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="grid gap-5 border border-border bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_12rem] sm:p-6"
    >
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          {slot.sectionLabel}
        </p>
        <h3 className="mt-2 font-serif text-xl text-ink">{slot.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{slot.description}</p>

        <label
          htmlFor={`${slot.field}-asset`}
          className="mt-5 block text-xs font-semibold text-ink"
        >
          Select an uploaded image
        </label>
        <select
          id={`${slot.field}-asset`}
          value={assetId}
          onChange={(event) => {
            const nextAssetId = event.target.value;
            setAssetId(nextAssetId);
            if (nextAssetId !== assetId) {
              setAlt("");
            }
            setError("");
            setNotice("");
          }}
          className="mt-2 h-11 w-full border border-border bg-surface px-3 text-sm text-ink outline-none focus:border-accent"
        >
          <option value="">No image selected</option>
          {image.assetId &&
            !assets.some((asset) => asset.id === image.assetId) && (
              <option value={image.assetId}>Current image</option>
            )}
          {assets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.publicId.split("/").pop()}
            </option>
          ))}
        </select>

        {slot.requiresAlt && (
          <label
            htmlFor={`${slot.field}-alt`}
            className="mt-4 block text-xs font-semibold text-ink"
          >
            Alternative text
            <input
              id={`${slot.field}-alt`}
              type="text"
              value={alt}
              onChange={(event) => {
                setAlt(event.target.value);
                setError("");
                setNotice("");
              }}
              maxLength={200}
              disabled={!assetId}
              placeholder="Describe the image for screen readers"
              className="mt-2 h-11 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent disabled:bg-paper disabled:text-muted"
            />
          </label>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="inline-flex min-h-10 items-center gap-2 bg-button px-4 py-2 text-xs font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Save size={15} aria-hidden="true" />
            )}
            {saving ? "Saving…" : "Save image"}
          </button>
          {error && (
            <p role="alert" className="text-xs leading-5 text-accent">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="text-xs leading-5 text-ink">
              {notice}
            </p>
          )}
        </div>
      </div>

      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border border-border bg-paper">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={slot.requiresAlt ? alt || slot.title : slot.title}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted">
            <ImageIcon size={22} strokeWidth={1.5} aria-hidden="true" />
            <span className="text-xs">No image selected</span>
          </div>
        )}
      </div>
    </form>
  );
}

function AboutImageSettings({ assets }) {
  const { refreshSettings } = useSiteSettings();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [savingField, setSavingField] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getAdminSettings({ signal: controller.signal })
      .then(setSettings)
      .catch((error) => {
        if (error?.name !== "CanceledError") {
          setLoadingError(
            getApiErrorMessage(error, "Could not load About image settings.")
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  async function saveImage(field, updates) {
    setSavingField(field);

    try {
      const savedSettings = await updateAdminSettings({
        [field]: updates,
      });
      setSettings(savedSettings);
      await refreshSettings();
      return savedSettings[field];
    } finally {
      setSavingField("");
    }
  }

  return (
    <section
      aria-labelledby="about-image-settings-heading"
      className="space-y-4"
    >
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          Public About page
        </p>
        <h2
          id="about-image-settings-heading"
          className="mt-2 font-serif text-2xl text-ink"
        >
          Active About images
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Upload images to the About folder above, then select one for each
          page location. Active images cannot be deleted from the library.
        </p>
      </div>

      {loading ? (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          Loading About image settings…
        </p>
      ) : loadingError ? (
        <p role="alert" className="border border-border bg-surface p-4 text-sm text-accent">
          {loadingError}
        </p>
      ) : (
        <div className="space-y-4">
          {imageSlots.map((slot) => (
            <ImageSlotEditor
              key={slot.field}
              slot={slot}
              image={settings[slot.field]}
              assets={assets}
              saving={savingField === slot.field}
              onSave={saveImage}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default AboutImageSettings;
