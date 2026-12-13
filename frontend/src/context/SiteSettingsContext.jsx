import { useCallback, useEffect, useMemo, useState } from "react";

import SiteSettingsContext from "./siteSettingsContext.js";
import { getApiErrorMessage } from "../services/api.js";
import { getPublicSettings } from "../services/settingsService.js";

const EMPTY_SETTINGS = {
  aboutProfileImage: { url: "", alt: "" },
  aboutAdditionalImage: { url: "", alt: "" },
  logo: { url: "", alt: "" },
  favicon: { url: "" },
  socialLinks: { instagram: "", x: "", linkedin: "", email: "" },
};

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshSettings = useCallback(async ({ signal } = {}) => {
    try {
      const nextSettings = await getPublicSettings({ signal });
      setSettings(nextSettings);
      setError("");
      return nextSettings;
    } catch (requestError) {
      if (requestError?.name !== "CanceledError") {
        setError(
          getApiErrorMessage(
            requestError,
            "Public site settings are unavailable."
          )
        );
      }

      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getPublicSettings({ signal: controller.signal })
      .then((nextSettings) => {
        setSettings(nextSettings);
        setError("");
      })
      .catch((requestError) => {
        if (requestError?.name !== "CanceledError") {
          setError(
            getApiErrorMessage(
              requestError,
              "Public site settings are unavailable."
            )
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [refreshSettings]);

  useEffect(() => {
    const faviconUrl = settings.favicon?.url;
    if (!faviconUrl) {
      return undefined;
    }

    let faviconLink = document.querySelector('link[rel~="icon"]');
    const createdLink = !faviconLink;

    if (!faviconLink) {
      faviconLink = document.createElement("link");
      faviconLink.rel = "icon";
      document.head.appendChild(faviconLink);
    }

    const previousHref = faviconLink.getAttribute("href");
    const previousType = faviconLink.getAttribute("type");

    function restoreFallback() {
      faviconLink.removeEventListener("error", restoreFallback);

      if (previousHref) {
        faviconLink.setAttribute("href", previousHref);
        if (previousType) {
          faviconLink.setAttribute("type", previousType);
        }
      } else {
        faviconLink.remove();
      }
    }

    faviconLink.addEventListener("error", restoreFallback, { once: true });
    faviconLink.removeAttribute("type");
    faviconLink.setAttribute("href", faviconUrl);

    return () => {
      faviconLink.removeEventListener("error", restoreFallback);

      if (faviconLink.getAttribute("href") === faviconUrl) {
        if (createdLink) {
          faviconLink.remove();
        } else if (previousHref) {
          faviconLink.setAttribute("href", previousHref);
          if (previousType) {
            faviconLink.setAttribute("type", previousType);
          }
        }
      }
    };
  }, [settings.favicon?.url]);

  const value = useMemo(
    () => ({ settings, loading, error, refreshSettings }),
    [settings, loading, error, refreshSettings]
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
