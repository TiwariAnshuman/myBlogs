import { useEffect, useState } from "react";
import {
  Check,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
  X,
} from "lucide-react";

import { getApiErrorMessage } from "../../services/api.js";
import { normalizeSlugInput, slugify } from "../../utils/slugify.js";

function emptyForm() {
  return { name: "", slug: "", description: "", isActive: true };
}

function sortItems(items) {
  return [...items].sort((first, second) =>
    first.name.localeCompare(second.name, undefined, { sensitivity: "base" })
  );
}

function TaxonomyForm({
  kind,
  form,
  onChange,
  onNameChange,
  onSlugChange,
  onSubmit,
  onCancel,
  isSaving,
  error,
}) {
  const isCategory = kind === "category";

  return (
    <form onSubmit={onSubmit} className="space-y-4 border-t border-border pt-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-ink">
          Name
          <input
            type="text"
            autoFocus
            value={form.name}
            onChange={(event) => onNameChange(event.target.value)}
            maxLength={isCategory ? 50 : 30}
            required
            className="mt-2 h-10 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
            placeholder={isCategory ? "e.g. Essays" : "e.g. Writing"}
          />
        </label>
        <label className="block text-xs font-semibold text-ink">
          Slug
          <input
            type="text"
            value={form.slug}
            onChange={(event) => onSlugChange(event.target.value)}
            maxLength={100}
            required
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            title="Use lowercase letters, numbers, and single hyphens."
            className="mt-2 h-10 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
            placeholder="a-url-friendly-name"
          />
        </label>
      </div>

      {isCategory && (
        <>
          <label className="block text-xs font-semibold text-ink">
            Description <span className="font-normal text-muted">(optional)</span>
            <textarea
              value={form.description}
              onChange={(event) => onChange("description", event.target.value)}
              maxLength={300}
              rows={2}
              className="mt-2 w-full resize-y border border-border px-3 py-2 text-sm font-normal leading-5 text-ink outline-none focus:border-accent"
              placeholder="A short note about this category"
            />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => onChange("isActive", event.target.checked)}
              className="accent-accent"
            />
            Available for new articles
          </label>
        </>
      )}

      {error && (
        <p role="alert" className="text-sm leading-6 text-accent">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 bg-button px-4 text-xs font-semibold text-buttonText hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <Check size={15} aria-hidden="true" />
          )}
          {form._id ? `Save ${kind}` : `Create ${kind}`}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 border border-border px-4 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
        >
          <X size={15} aria-hidden="true" />
          Cancel
        </button>
      </div>
    </form>
  );
}

function TaxonomyManager({
  kind,
  title,
  description,
  loadItems,
  createItem,
  updateItem,
  deleteItem,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [formMode, setFormMode] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyItemId, setBusyItemId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        if (!active) {
          return null;
        }
        setLoading(true);
        setLoadError("");
        return loadItems({ signal: controller.signal });
      })
      .then((result) => {
        if (active && result) {
          setItems(sortItems(result));
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active && !controller.signal.aborted) {
          setLoadError(
            getApiErrorMessage(
              error,
              `Could not load ${kind === "category" ? "categories" : "tags"}.`
            )
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [kind, loadItems, retryCount]);

  function startCreate() {
    setForm(emptyForm());
    setFormMode("create");
    setSlugTouched(false);
    setFormError("");
    setActionError("");
  }

  function startEdit(item) {
    setForm({
      _id: item._id,
      name: item.name ?? "",
      slug: item.slug ?? "",
      description: item.description ?? "",
      isActive: item.isActive ?? true,
    });
    setFormMode(item._id);
    setSlugTouched(true);
    setFormError("");
    setActionError("");
  }

  function cancelForm() {
    setFormMode("");
    setForm(emptyForm());
    setFormError("");
  }

  function handleNameChange(value) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value, 100),
    }));
  }

  function handleSlugChange(value) {
    setSlugTouched(true);
    setForm((current) => ({
      ...current,
      slug: normalizeSlugInput(value, 100),
    }));
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) {
      return;
    }

    const name = form.name.trim();
    const slug = form.slug.trim();
    if (!name || !slug) {
      setFormError("A name and URL slug are required.");
      return;
    }

    const payload = { name, slug };
    if (kind === "category") {
      payload.description = form.description.trim();
      payload.isActive = form.isActive;
    }

    setSaving(true);
    setFormError("");
    setActionError("");

    try {
      const savedItem = form._id
        ? await updateItem(form._id, payload)
        : await createItem(payload);
      setItems((current) =>
        sortItems(
          form._id
            ? current.map((item) =>
                item._id === savedItem._id ? savedItem : item
              )
            : [...current, savedItem]
        )
      );
      cancelForm();
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, `Could not save this ${kind}.`)
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(category) {
    setBusyItemId(category._id);
    setActionError("");
    try {
      const updatedCategory = await updateItem(category._id, {
        isActive: !category.isActive,
      });
      setItems((current) =>
        sortItems(
          current.map((item) =>
            item._id === updatedCategory._id ? updatedCategory : item
          )
        )
      );
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, "Could not update this category.")
      );
    } finally {
      setBusyItemId("");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setBusyItemId(deleteTarget._id);
    setActionError("");
    try {
      await deleteItem(deleteTarget._id);
      setItems((current) =>
        current.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          `Could not delete this ${kind}. It may still be in use.`
        )
      );
    } finally {
      setBusyItemId("");
    }
  }

  if (loading) {
    return (
      <div role="status" aria-label={`Loading ${kind}s`} className="space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse border border-border bg-surface"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent">
            Editorial organization
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {description}
          </p>
        </div>
        {!formMode && !loadError && (
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex h-10 items-center gap-2 bg-button px-4 text-xs font-semibold text-buttonText transition-colors hover:bg-accent"
          >
            <Plus size={16} aria-hidden="true" />
            Add {kind}
          </button>
        )}
      </div>

      {loadError ? (
        <section className="border border-border bg-surface px-6 py-10">
          <p role="alert" className="text-sm text-accent">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </section>
      ) : (
        <>
          {actionError && (
            <p
              role="alert"
              className="mb-4 border border-dangerBorder bg-dangerBg px-4 py-3 text-sm text-accent"
            >
              {actionError}
            </p>
          )}

          {formMode === "create" && (
            <section className="mb-5 border border-border bg-surface p-5 sm:p-6">
              <h2 className="font-serif text-xl font-semibold text-ink">
                New {kind}
              </h2>
              <TaxonomyForm
                kind={kind}
                form={form}
                onChange={updateField}
                onNameChange={handleNameChange}
                onSlugChange={handleSlugChange}
                onSubmit={handleSubmit}
                onCancel={cancelForm}
                isSaving={saving}
                error={formError}
              />
            </section>
          )}

          <section className="overflow-hidden border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-serif text-lg font-semibold text-ink">
                {kind === "category" ? "All categories" : "All tags"}
              </h2>
              <span className="text-xs text-muted">
                {items.length} {items.length === 1 ? kind : `${kind}s`}
              </span>
            </div>

            {items.length === 0 && formMode !== "create" ? (
              <div className="px-5 py-12 text-center">
                <span className="mx-auto inline-flex h-11 w-11 items-center justify-center bg-paper text-accent">
                  <Tag size={18} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl text-ink">
                  No {kind}s yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Add a {kind} to make it available in your article editor.
                </p>
                <button
                  type="button"
                  onClick={startCreate}
                  className="mt-5 text-sm font-semibold text-accent hover:text-ink"
                >
                  Add your first {kind}
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item._id} className="px-4 py-4 sm:px-5">
                    {formMode === item._id ? (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-serif text-lg font-semibold text-ink">
                            Edit {kind}
                          </h3>
                          {formError && (
                            <p role="alert" className="text-xs text-accent">
                              {formError}
                            </p>
                          )}
                        </div>
                        <TaxonomyForm
                          kind={kind}
                          form={form}
                          onChange={updateField}
                          onNameChange={handleNameChange}
                          onSlugChange={handleSlugChange}
                          onSubmit={handleSubmit}
                          onCancel={cancelForm}
                          isSaving={saving}
                          error={formError}
                        />
                      </>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-medium text-ink">{item.name}</h3>
                            {kind === "category" && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  item.isActive
                                    ? "bg-successBg text-success"
                                    : "bg-paper text-muted"
                                }`}
                              >
                                {item.isActive ? "Active" : "Inactive"}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 break-all text-xs text-muted">
                            /{kind === "category" ? "category/" : "tag/"}
                            {item.slug}
                          </p>
                          {item.description && (
                            <p className="mt-2 max-w-2xl text-xs leading-5 text-muted">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {deleteTarget?._id === item._id ? (
                          <div
                            role="alertdialog"
                            aria-label={`Delete ${item.name}`}
                            className="flex flex-wrap items-center gap-2 border border-dangerBorder bg-dangerBg px-3 py-2"
                          >
                            <span className="mr-1 text-xs text-ink">
                              Delete “{item.name}”?
                            </span>
                            <button
                              type="button"
                              onClick={confirmDelete}
                              disabled={busyItemId === item._id}
                              className="text-xs font-semibold text-accent hover:text-ink disabled:opacity-50"
                            >
                              {busyItemId === item._id ? "Deleting…" : "Confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(null)}
                              disabled={busyItemId === item._id}
                              className="text-xs text-muted hover:text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex shrink-0 items-center gap-1">
                            {kind === "category" && (
                              <button
                                type="button"
                                onClick={() => toggleActive(item)}
                                disabled={busyItemId === item._id}
                                className="h-9 px-2 text-xs text-muted hover:text-accent disabled:opacity-50"
                              >
                                {busyItemId === item._id
                                  ? "Saving…"
                                  : item.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              aria-label={`Edit ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-muted hover:bg-paper hover:text-accent"
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget(item);
                                setActionError("");
                              }}
                              aria-label={`Delete ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-muted hover:bg-accentSoft hover:text-accent"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default TaxonomyManager;
