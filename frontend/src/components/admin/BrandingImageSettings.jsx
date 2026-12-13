import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

import { ImageSlotEditor } from "./AboutImageSettings.jsx";
import { getApiErrorMessage } from "../../services/api.js";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/settingsService.js";
import { useSiteSettings } from "../../context/useSiteSettings.js";

const imageSlots = [
  {
    field: "logo",
    title: "Website logo",
    description: "The image displayed in the public site header and footer.",
    sectionLabel: "Website branding",
    requiresAlt: true,
  },
  {
    field: "favicon",
    title: "Website favicon / icon",
    description: "The small icon shown in browser tabs and bookmarks.",
    sectionLabel: "Website branding",
    requiresAlt: false,
  },
];

function BrandingImageSettings({ assets }) {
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
            getApiErrorMessage(error, "Could not load branding settings.")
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
      aria-labelledby="branding-image-settings-heading"
      className="space-y-4"
    >
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          Public website
        </p>
        <h2
          id="branding-image-settings-heading"
          className="mt-2 font-serif text-2xl text-ink"
        >
          Website branding
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Upload images to the branding folder above, then select the logo and
          favicon to use on the public site.
        </p>
      </div>

      {loading ? (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          Loading branding settings…
        </p>
      ) : loadingError ? (
        <p
          role="alert"
          className="border border-border bg-surface p-4 text-sm text-accent"
        >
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

export default BrandingImageSettings;
