import { useCallback, useEffect, useState } from "react";
import { Image as ImageIcon, LoaderCircle, Trash2 } from "lucide-react";

import ImageUploadField from "../../components/admin/ImageUploadField.jsx";
import AboutImageSettings from "../../components/admin/AboutImageSettings.jsx";
import BrandingImageSettings from "../../components/admin/BrandingImageSettings.jsx";
import SocialLinksSettings from "../../components/admin/SocialLinksSettings.jsx";
import { getApiErrorMessage } from "../../services/api.js";
import {
  deleteAdminImage,
  getAdminImages,
} from "../../services/imageService.js";

const imageFolders = [
  { value: "articles", label: "Articles" },
  { value: "about", label: "About page" },
  { value: "branding", label: "Website branding" },
  { value: "content", label: "Article content" },
];

function Images() {
  const [folder, setFolder] = useState("articles");
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  const reloadAssets = useCallback(
    (signal) => getAdminImages({ folder }, { signal }),
    [folder]
  );

  useEffect(() => {
    const controller = new AbortController();

    reloadAssets(controller.signal)
      .then(setAssets)
      .catch((error) => {
        if (error?.name !== "CanceledError") {
          setAssets([]);
          setLoadingError(
            getApiErrorMessage(error, "Could not load uploaded images.")
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadAssets, reloadCount]);

  function handleUploaded(asset) {
    setAssets((currentAssets) => [asset, ...currentAssets]);
    setActionError("");
  }

  function reloadPage() {
    setLoading(true);
    setLoadingError("");
    setReloadCount((count) => count + 1);
  }

  async function handleDelete(asset) {
    if (deletingId) {
      return;
    }

    if (
      !window.confirm(
        "Delete this image from Cloudinary? This action cannot be undone."
      )
    ) {
      return;
    }

    setDeletingId(asset.id);
    setActionError("");

    try {
      await deleteAdminImage(asset.id);
      setAssets((currentAssets) =>
        currentAssets.filter((currentAsset) => currentAsset.id !== asset.id)
      );
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, "Could not delete this image.")
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="border-b border-border pb-6">
        <p className="text-[10px] uppercase tracking-[0.23em] text-accent">
          Media library
        </p>
        <h1 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
          Image management
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
          Upload and manage images stored in Cloudinary. Images are grouped by
          the part of the site where they will be used.
        </p>
      </header>

      <section className="max-w-sm">
        <label
          htmlFor="image-folder"
          className="block text-xs font-semibold text-ink"
        >
          Image area
        </label>
        <select
          id="image-folder"
          value={folder}
          onChange={(event) => {
            setFolder(event.target.value);
            setLoading(true);
            setLoadingError("");
            setActionError("");
          }}
          className="mt-2 h-11 w-full border border-border bg-surface px-3 text-sm text-ink outline-none focus:border-accent"
        >
          {imageFolders.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </section>

      <ImageUploadField folder={folder} onUploaded={handleUploaded} />

      {folder === "about" && <AboutImageSettings assets={assets} />}
      {folder === "about" && <SocialLinksSettings />}
      {folder === "branding" && <BrandingImageSettings assets={assets} />}

      <section aria-labelledby="uploaded-images-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              {imageFolders.find((item) => item.value === folder)?.label}
            </p>
            <h2
              id="uploaded-images-heading"
              className="mt-2 font-serif text-2xl text-ink"
            >
              Uploaded images
            </h2>
          </div>
          <button
            type="button"
            onClick={reloadPage}
            disabled={loading}
            className="text-xs font-semibold text-muted underline underline-offset-4 transition-colors hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {actionError && (
          <p role="alert" className="mb-4 text-sm leading-6 text-accent">
            {actionError}
          </p>
        )}

        {loading ? (
          <p role="status" className="flex items-center gap-2 text-sm text-muted">
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
            Loading images…
          </p>
        ) : loadingError ? (
          <div className="border border-border bg-surface p-5">
            <p role="alert" className="text-sm leading-6 text-accent">
              {loadingError}
            </p>
            <button
              type="button"
              onClick={reloadPage}
              className="mt-3 text-xs font-semibold text-ink underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : assets.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center border border-dashed border-border bg-surface px-5 text-center">
            <ImageIcon
              size={22}
              strokeWidth={1.5}
              className="text-muted"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-ink">
              No images uploaded here yet
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Choose a file above to add the first image.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {assets.map((asset) => (
              <li
                key={asset.id}
                className="overflow-hidden border border-border bg-surface"
              >
                <img
                  src={asset.url}
                  alt="Uploaded image preview"
                  loading="lazy"
                  className="aspect-[4/3] w-full bg-paper object-contain"
                />
                <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-ink">
                      {asset.publicId.split("/").pop()}
                    </p>
                    <p className="mt-1 text-[10px] text-muted">
                      {new Date(asset.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    disabled={Boolean(deletingId)}
                    aria-label={`Delete image ${asset.publicId.split("/").pop()}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-border text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === asset.id ? (
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 size={16} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Images;
