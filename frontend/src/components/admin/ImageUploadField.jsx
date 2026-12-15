import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Upload } from "lucide-react";

import { getApiErrorMessage } from "../../services/api.js";
import { uploadAdminImage } from "../../services/imageService.js";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function ImageUploadField({
  folder,
  onUploaded,
  compact = false,
  compactLabel = folder,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [progress, setProgress] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!previewUrl) {
      return undefined;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] ?? null;
    setError("");
    setNotice("");
    setProgress(null);

    if (!selectedFile) {
      setFile(null);
      setPreviewUrl("");
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.has(selectedFile.type.toLowerCase())) {
      setFile(null);
      setPreviewUrl("");
      setError("Choose a JPG, JPEG, PNG, or WEBP image.");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      setFile(null);
      setPreviewUrl("");
      setError("Image files must be 10 MB or smaller.");
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  async function handleUpload() {
    if (!file || uploading) {
      return;
    }

    setUploading(true);
    setProgress(0);
    setError("");
    setNotice("");

    try {
      const asset = await uploadAdminImage(file, folder, setProgress);
      setFile(null);
      setPreviewUrl("");
      setProgress(100);
      setNotice("Image uploaded successfully.");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      onUploaded(asset);
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError, "Could not upload this image."));
      setProgress(null);
    } finally {
      setUploading(false);
    }
  }

  return (
    <section
      className={
        compact
          ? "border-t border-border bg-paper p-4"
          : "border border-border bg-surface p-5 sm:p-6"
      }
    >
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          {compact ? `Add to ${compactLabel}` : `Add to ${folder}`}
        </p>
        <h2 className="mt-2 font-serif text-xl text-ink">Upload an image</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          JPG, PNG, and WEBP files up to 10 MB are supported.
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-end">
        <div>
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-ink"
          >
            Choose an image
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="mt-2 block w-full cursor-pointer text-sm text-muted file:mr-3 file:border-0 file:bg-paper file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-ink hover:file:bg-editor disabled:cursor-not-allowed"
          />
        </div>

        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border border-border bg-paper">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview of the selected image"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted">
              <ImagePlus size={23} strokeWidth={1.5} aria-hidden="true" />
              <span className="text-xs">Preview appears here</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || uploading}
          className="inline-flex min-h-11 items-center gap-2 bg-button px-4 py-2.5 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Upload size={16} aria-hidden="true" />
          )}
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        {file && (
          <span className="max-w-full truncate text-xs text-muted">
            {file.name}
          </span>
        )}
      </div>

      {progress !== null && (
        <div className="mt-4" aria-live="polite">
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>{uploading ? "Uploading image" : "Upload complete"}</span>
            <span>{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Image upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-1.5 overflow-hidden bg-paper"
          >
            <div
              className="h-full bg-accent transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm leading-6 text-accent">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm leading-6 text-ink">
          {notice}
        </p>
      )}
    </section>
  );
}

export default ImageUploadField;
