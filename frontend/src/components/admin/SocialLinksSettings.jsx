import { useEffect, useState } from "react";
import { LoaderCircle, Save } from "lucide-react";

import { getApiErrorMessage } from "../../services/api.js";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/settingsService.js";
import { useSiteSettings } from "../../context/useSiteSettings.js";

const emptySocialLinks = {
  instagram: "",
  x: "",
  linkedin: "",
  email: "",
};

const fields = [
  {
    field: "instagram",
    label: "Instagram profile URL",
    type: "url",
    autoComplete: "url",
  },
  {
    field: "x",
    label: "X (Twitter) profile URL",
    type: "url",
    autoComplete: "url",
  },
  {
    field: "linkedin",
    label: "LinkedIn profile URL",
    type: "url",
    autoComplete: "url",
  },
  {
    field: "email",
    label: "Gmail address",
    type: "email",
    autoComplete: "email",
  },
];

function normalizeLinks(links = {}) {
  return Object.fromEntries(
    Object.keys(emptySocialLinks).map((field) => [
      field,
      typeof links[field] === "string" ? links[field] : "",
    ])
  );
}

function SocialLinksSettings() {
  const { refreshSettings } = useSiteSettings();
  const [values, setValues] = useState(emptySocialLinks);
  const [savedValues, setSavedValues] = useState(emptySocialLinks);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getAdminSettings({ signal: controller.signal })
      .then((settings) => {
        const links = normalizeLinks(settings.socialLinks);
        setValues(links);
        setSavedValues(links);
      })
      .catch((requestError) => {
        if (requestError?.name !== "CanceledError") {
          setLoadingError(
            getApiErrorMessage(requestError, "Could not load social links.")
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

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const updates = normalizeLinks(
        Object.fromEntries(
          Object.entries(values).map(([field, value]) => [
            field,
            value.trim(),
          ])
        )
      );
      const settings = await updateAdminSettings({ socialLinks: updates });
      const savedLinks = normalizeLinks(settings.socialLinks);
      setValues(savedLinks);
      setSavedValues(savedLinks);
      await refreshSettings();
      setNotice("Social links saved.");
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Could not save social links."));
    } finally {
      setSaving(false);
    }
  }

  const hasChanges = JSON.stringify(values) !== JSON.stringify(savedValues);

  return (
    <section
      aria-labelledby="social-links-settings-heading"
      className="space-y-4"
    >
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          Public About page
        </p>
        <h2
          id="social-links-settings-heading"
          className="mt-2 font-serif text-2xl text-ink"
        >
          Social profiles
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Configure only the profiles you want to show. Social profile links
          must use HTTPS and their matching platform domain.
        </p>
      </div>

      {loading ? (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          Loading social links…
        </p>
      ) : loadingError ? (
        <p
          role="alert"
          className="border border-border bg-surface p-4 text-sm text-accent"
        >
          {loadingError}
        </p>
      ) : (
        <form
          onSubmit={handleSave}
          className="border border-border bg-surface p-5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ field, label, type, autoComplete }) => (
              <label
                key={field}
                htmlFor={`social-link-${field}`}
                className="block text-xs font-semibold text-ink"
              >
                {label}
                <input
                  id={`social-link-${field}`}
                  type={type}
                  autoComplete={autoComplete}
                  inputMode={type === "url" ? "url" : undefined}
                  value={values[field]}
                  onChange={(event) => {
                    setValues((current) => ({
                      ...current,
                      [field]: event.target.value,
                    }));
                    setError("");
                    setNotice("");
                  }}
                  className="mt-2 h-11 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
                />
              </label>
            ))}
          </div>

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
              {saving ? "Saving…" : "Save social links"}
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
        </form>
      )}
    </section>
  );
}

export default SocialLinksSettings;
