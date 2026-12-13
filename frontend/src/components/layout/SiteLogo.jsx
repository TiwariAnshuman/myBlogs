import { useState } from "react";

import { aboutContent } from "../../data/aboutContent.js";
import { useSiteSettings } from "../../context/useSiteSettings.js";

function SiteLogo({ fallbackClassName, imageClassName }) {
  const { settings } = useSiteSettings();
  const [failedUrl, setFailedUrl] = useState("");
  const logoUrl = settings.logo?.url;

  if (logoUrl && failedUrl !== logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={settings.logo.alt || `${aboutContent.name} home`}
        className={imageClassName}
        onError={() => setFailedUrl(logoUrl)}
      />
    );
  }

  return (
    <span className={fallbackClassName}>
      {aboutContent.name}
      <span className="text-accent">.</span>
    </span>
  );
}

export default SiteLogo;
