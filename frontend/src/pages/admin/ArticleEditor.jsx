import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  LoaderCircle,
  Save,
  Send,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import RichTextEditor from "../../components/admin/editor/RichTextEditor.jsx";
import ImageUploadField from "../../components/admin/ImageUploadField.jsx";
import { getApiErrorMessage } from "../../services/api.js";
import {
  createArticle,
  getAdminArticleById,
  updateArticle,
} from "../../services/articleService.js";
import { getCategories } from "../../services/categoryService.js";
import { getTags } from "../../services/tagService.js";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";
import { slugify, normalizeSlugInput } from "../../utils/slugify.js";

const EMPTY_DOCUMENT = { type: "doc", content: [] };
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function createEmptyForm() {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: EMPTY_DOCUMENT,
    category: "",
    tags: [],
    coverImageUrl: "",
    coverImagePublicId: "",
    coverImageAlt: "",
    seoTitle: "",
    seoDescription: "",
    status: "draft",
  };
}

function articleToForm(article) {
  return {
    title: article.title ?? "",
    slug: article.slug ?? "",
    excerpt: article.excerpt ?? "",
    content: article.content ?? EMPTY_DOCUMENT,
    category:
      typeof article.category === "string"
        ? article.category
        : article.category?._id ?? "",
    tags: (article.tags ?? []).map((tag) =>
      typeof tag === "string" ? tag : tag._id
    ),
    coverImageUrl: article.coverImage?.url ?? "",
    coverImagePublicId: article.coverImage?.publicId ?? "",
    coverImageAlt: article.coverImage?.alt ?? "",
    seoTitle: article.seo?.title ?? "",
    seoDescription: article.seo?.description ?? "",
    status: article.status ?? "draft",
  };
}

function serializeForm(form) {
  return JSON.stringify(form);
}

function getArticleText(node) {
  if (Array.isArray(node)) {
    return node.map(getArticleText).join(" ");
  }

  if (!node || typeof node !== "object") {
    return "";
  }

  return [
    typeof node.text === "string" ? node.text : "",
    Array.isArray(node.content) ? getArticleText(node.content) : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function validateForm(form, nextStatus) {
  const errors = {};

  if (!form.title.trim()) {
    errors.title = "Enter an article title.";
  } else if (form.title.trim().length > 150) {
    errors.title = "Titles must be 150 characters or fewer.";
  }

  if (!form.slug.trim()) {
    errors.slug = "A URL slug is required.";
  } else if (!SLUG_PATTERN.test(form.slug.trim())) {
    errors.slug = "Use lowercase letters, numbers, and single hyphens.";
  }

  if (!form.excerpt.trim()) {
    errors.excerpt = "Add a short summary for your article.";
  } else if (form.excerpt.trim().length > 300) {
    errors.excerpt = "Summaries must be 300 characters or fewer.";
  }

  if (
    form.coverImageUrl.trim() &&
    !isSafeContentUrl(form.coverImageUrl)
  ) {
    errors.coverImageUrl =
      "Use an HTTP(S) URL or a site-relative image path.";
  }

  if (
    nextStatus === "published" &&
    !getArticleText(form.content).trim()
  ) {
    errors.content = "Add article text before publishing.";
  }

  if (nextStatus === "published" && !form.category) {
    errors.category = "Choose a category before publishing.";
  }

  if (form.tags.length > 30) {
    errors.tags = "Choose no more than 30 tags.";
  }

  return errors;
}

function FieldError({ children }) {
  if (!children) {
    return null;
  }

  return (
    <p role="alert" className="mt-1.5 text-xs leading-5 text-accent">
      {children}
    </p>
  );
}

function ArticleStatus({ status }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      {status}
    </span>
  );
}

function ArticleEditor() {
  const { articleId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState(createEmptyForm);
  const [initialSnapshot, setInitialSnapshot] = useState(
    serializeForm(createEmptyForm())
  );
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [savingStatus, setSavingStatus] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveNotice, setSaveNotice] = useState(
    location.state?.notice ?? ""
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const slugManuallyEdited = useRef(Boolean(articleId));
  const saveInProgress = useRef(false);

  const isDirty = useMemo(
    () => serializeForm(form) !== initialSnapshot,
    [form, initialSnapshot]
  );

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
        return Promise.all([
          getCategories({ signal: controller.signal }),
          getTags({ signal: controller.signal }),
          articleId
            ? getAdminArticleById(articleId, { signal: controller.signal })
            : Promise.resolve(null),
        ]);
      })
      .then((result) => {
        if (!active || !result) {
          return;
        }

        const [categoryList, tagList, article] = result;
        const nextForm = article ? articleToForm(article) : createEmptyForm();
        setCategories(categoryList);
        setTags(tagList);
        setForm(nextForm);
        setInitialSnapshot(serializeForm(nextForm));
        slugManuallyEdited.current = Boolean(articleId);
        setLoading(false);
      })
      .catch((error) => {
        if (active && !controller.signal.aborted) {
          setLoadError(
            getApiErrorMessage(error, "Could not load the article editor.")
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [articleId, retryCount]);

  useEffect(() => {
    if (!isDirty) {
      return undefined;
    }

    function warnBeforeLeaving(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    function confirmLinkNavigation(event) {
      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) {
        return;
      }

      const target = new URL(link.href, window.location.href);
      if (target.href === window.location.href) {
        return;
      }

      if (!window.confirm("You have unsaved changes. Leave this page?")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }

    window.addEventListener("beforeunload", warnBeforeLeaving);
    document.addEventListener("click", confirmLinkNavigation, true);

    return () => {
      window.removeEventListener("beforeunload", warnBeforeLeaving);
      document.removeEventListener("click", confirmLinkNavigation, true);
    };
  }, [isDirty]);

  function updateField(name, value) {
    setSaveNotice("");
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updateCoverImageUrl(value) {
    setSaveNotice("");
    setFieldErrors((current) => ({ ...current, coverImageUrl: "" }));
    setForm((current) => ({
      ...current,
      coverImageUrl: value,
      coverImagePublicId: "",
    }));
  }

  function applyUploadedCoverImage(asset) {
    setSaveNotice("");
    setFieldErrors((current) => ({ ...current, coverImageUrl: "" }));
    setForm((current) => ({
      ...current,
      coverImageUrl: asset.url,
      coverImagePublicId: asset.publicId,
    }));
  }

  function handleTitleChange(value) {
    setSaveNotice("");
    setFieldErrors((current) => ({ ...current, title: "" }));
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugManuallyEdited.current ? current.slug : slugify(value),
    }));
  }

  function handleSlugChange(value) {
    slugManuallyEdited.current = true;
    updateField("slug", normalizeSlugInput(value));
  }

  function toggleTag(tagId) {
    setForm((current) => ({
      ...current,
      tags: current.tags.includes(tagId)
        ? current.tags.filter((id) => id !== tagId)
        : [...current.tags, tagId],
    }));
    setSaveNotice("");
  }

  async function saveArticle(nextStatus) {
    if (saveInProgress.current) {
      return;
    }

    const validationErrors = validateForm(form, nextStatus);
    setFieldErrors(validationErrors);
    setSaveError("");
    setSaveNotice("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    saveInProgress.current = true;
    setSavingStatus(nextStatus);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content,
      category: form.category || null,
      tags: form.tags,
      coverImage: {
        url: form.coverImageUrl.trim(),
        publicId: form.coverImagePublicId.trim(),
        alt: form.coverImageAlt.trim(),
      },
      seo: {
        title: form.seoTitle.trim(),
        description: form.seoDescription.trim(),
      },
      status: nextStatus,
    };

    try {
      const savedArticle = articleId
        ? await updateArticle(articleId, payload)
        : await createArticle(payload);
      const savedForm = articleToForm(savedArticle);
      setForm(savedForm);
      setInitialSnapshot(serializeForm(savedForm));
      setFieldErrors({});
      const notice = savedArticle.imageCleanup?.failed?.length
        ? "Article saved, but some old images could not be removed."
        : savedArticle.status === "published"
          ? "Article published successfully."
          : "Draft saved successfully.";
      setSaveNotice(notice);

      if (!articleId) {
        navigate(`/admin/articles/${savedArticle._id}/edit`, {
          replace: true,
          state: {
            notice,
          },
        });
      }
    } catch (error) {
      setSaveError(
        getApiErrorMessage(error, "Could not save this article. Please try again.")
      );
    } finally {
      saveInProgress.current = false;
      setSavingStatus("");
    }
  }

  function handlePreview() {
    navigate(
      articleId
        ? `/admin/articles/${articleId}/preview`
        : "/admin/articles/new/preview",
      {
        state: {
          article: {
            ...form,
            category: categories.find(
              (category) => category._id === form.category
            ),
            tags: tags.filter((tag) => form.tags.includes(tag._id)),
          },
        },
      }
    );
  }

  const activeCategories = categories.filter((category) => category.isActive);
  const hasSelectedCategory = categories.some(
    (category) => category._id === form.category
  );

  if (loading) {
    return (
      <div role="status" className="space-y-5">
        <div className="h-8 w-64 animate-pulse bg-surface" />
        <div className="h-20 animate-pulse border border-border bg-surface" />
        <div className="h-[28rem] animate-pulse border border-border bg-surface" />
      </div>
    );
  }

  if (loadError) {
    return (
      <section className="border border-border bg-surface px-6 py-10">
        <h1 className="font-serif text-3xl text-ink">Editor unavailable</h1>
        <p role="alert" className="mt-3 text-sm text-accent">
          {loadError}
        </p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-5 bg-button px-4 py-2.5 text-sm font-semibold text-buttonText hover:bg-accent"
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/articles"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to articles
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
              {articleId ? "Edit article" : "Write an article"}
            </h1>
            <ArticleStatus status={form.status} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePreview}
            className="inline-flex h-10 items-center gap-2 border border-border bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <Eye size={15} aria-hidden="true" />
            Preview
          </button>
          {form.status === "published" ? (
            <>
              <button
                type="button"
                onClick={() => saveArticle("draft")}
                disabled={Boolean(savingStatus)}
                className="inline-flex h-10 items-center gap-2 border border-border bg-surface px-3 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
              >
                {savingStatus === "draft" ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                Save as draft
              </button>
              <button
                type="button"
                onClick={() => saveArticle("published")}
                disabled={Boolean(savingStatus)}
                className="inline-flex h-10 items-center gap-2 bg-button px-4 text-xs font-semibold text-buttonText transition-colors hover:bg-accent disabled:opacity-50"
              >
                {savingStatus === "published" ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Check size={15} />
                )}
                Save changes
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => saveArticle("draft")}
                disabled={Boolean(savingStatus)}
                className="inline-flex h-10 items-center gap-2 border border-border bg-surface px-3 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
              >
                {savingStatus === "draft" ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                Save draft
              </button>
              <button
                type="button"
                onClick={() => saveArticle("published")}
                disabled={Boolean(savingStatus)}
                className="inline-flex h-10 items-center gap-2 bg-button px-4 text-xs font-semibold text-buttonText transition-colors hover:bg-accent disabled:opacity-50"
              >
                {savingStatus === "published" ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                Publish
              </button>
            </>
          )}
        </div>
      </div>

      {saveNotice && (
        <p
          role="status"
          className="mb-5 border border-border bg-successBg px-4 py-3 text-sm text-success"
        >
          {saveNotice}
        </p>
      )}
      {saveError && (
        <p
          role="alert"
          className="mb-5 border border-dangerBorder bg-dangerBg px-4 py-3 text-sm text-accent"
        >
          {saveError}
        </p>
      )}
      {isDirty && (
        <p className="mb-4 text-xs text-muted" aria-live="polite">
          Unsaved changes
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-6">
          <section className="border border-border bg-surface p-5 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Article details
            </h2>
            <p className="mt-1 text-xs text-muted">
              Shape the title and summary readers will see first.
            </p>

            <label className="mt-6 block text-xs font-semibold text-ink">
              Title <span className="text-accent">*</span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                maxLength={150}
                aria-invalid={Boolean(fieldErrors.title)}
                className="mt-2 h-12 w-full border border-border px-3 text-base text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
                placeholder="Give your story a title"
              />
              <FieldError>{fieldErrors.title}</FieldError>
            </label>

            <label className="mt-5 block text-xs font-semibold text-ink">
              URL slug <span className="text-accent">*</span>
              <div className="mt-2 flex h-11 items-center border border-border focus-within:border-accent">
                <span className="shrink-0 border-r border-border px-3 text-xs text-muted">
                  /articles/
                </span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(event) => handleSlugChange(event.target.value)}
                  maxLength={150}
                  aria-invalid={Boolean(fieldErrors.slug)}
                  className="h-full min-w-0 flex-1 px-3 text-sm text-ink outline-none"
                  placeholder="your-article-title"
                />
              </div>
              <FieldError>{fieldErrors.slug}</FieldError>
            </label>

            <label className="mt-5 block text-xs font-semibold text-ink">
              Excerpt <span className="text-accent">*</span>
              <textarea
                value={form.excerpt}
                onChange={(event) => updateField("excerpt", event.target.value)}
                maxLength={300}
                rows={3}
                aria-invalid={Boolean(fieldErrors.excerpt)}
                className="mt-2 w-full resize-y border border-border px-3 py-3 text-sm leading-6 text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
                placeholder="A short introduction to your article"
              />
              <span className="mt-1 block text-right text-[11px] font-normal text-muted">
                {form.excerpt.length}/300
              </span>
              <FieldError>{fieldErrors.excerpt}</FieldError>
            </label>
          </section>

          <section className="border border-border bg-surface">
            <div className="border-b border-border px-5 py-4 sm:px-7">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Article body
              </h2>
              <p className="mt-1 text-xs text-muted">
                Use the toolbar to format, structure, and illustrate your story.
              </p>
              <FieldError>{fieldErrors.content}</FieldError>
            </div>
            <RichTextEditor
              content={form.content}
              onChange={(content) => updateField("content", content)}
            />
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-lg font-semibold text-ink">
              Organization
            </h2>

            <label className="mt-4 block text-xs font-semibold text-ink">
              Category
              <select
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                aria-invalid={Boolean(fieldErrors.category)}
                className="mt-2 h-10 w-full border border-border bg-surface px-3 text-sm font-normal text-ink outline-none focus:border-accent"
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                    disabled={!category.isActive}
                  >
                    {category.name}
                    {!category.isActive ? " (inactive)" : ""}
                  </option>
                ))}
              </select>
              {!activeCategories.length && (
                <span className="mt-1 block font-normal leading-5 text-muted">
                  Create an active category to publish an article.
                </span>
              )}
              {hasSelectedCategory &&
                !activeCategories.some(
                  (category) => category._id === form.category
                ) && (
                  <span className="mt-1 block font-normal leading-5 text-accent">
                    This category is inactive. Choose an active category before
                    publishing.
                  </span>
                )}
              <FieldError>{fieldErrors.category}</FieldError>
            </label>

            <fieldset className="mt-5">
              <legend className="text-xs font-semibold text-ink">Tags</legend>
              <FieldError>{fieldErrors.tags}</FieldError>
              {tags.length ? (
                <div className="mt-2 max-h-52 space-y-1 overflow-y-auto border border-border p-2">
                  {tags.map((tag) => (
                    <label
                      key={tag._id}
                      className="flex cursor-pointer items-center gap-2 px-2 py-2 text-xs text-muted hover:bg-paper"
                    >
                      <input
                        type="checkbox"
                        checked={form.tags.includes(tag._id)}
                        onChange={() => toggleTag(tag._id)}
                        className="accent-accent"
                      />
                      {tag.name}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs leading-5 text-muted">
                  No tags are available yet. You can add them from Tag
                  Management.
                </p>
              )}
            </fieldset>
          </section>

          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-lg font-semibold text-ink">
              Cover image
            </h2>
            <div className="mt-4 flex aspect-[16/9] items-center justify-center overflow-hidden border border-border bg-paper">
              {form.coverImageUrl ? (
                <img
                  src={form.coverImageUrl}
                  alt={form.coverImageAlt || "Article cover image preview"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <p className="px-4 text-center text-xs text-muted">
                  No cover image selected.
                </p>
              )}
            </div>
            <div className="mt-4">
              <ImageUploadField
                folder="articles"
                onUploaded={applyUploadedCoverImage}
                compact
                compactLabel="cover image"
              />
            </div>
            <label className="mt-4 block text-xs font-semibold text-ink">
              Image URL (optional)
              <input
                type="text"
                inputMode="url"
                value={form.coverImageUrl}
                onChange={(event) => updateCoverImageUrl(event.target.value)}
                aria-invalid={Boolean(fieldErrors.coverImageUrl)}
                className="mt-2 h-10 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
                placeholder="https://… or /images/cover.jpg"
              />
              <FieldError>{fieldErrors.coverImageUrl}</FieldError>
            </label>
            <label className="mt-4 block text-xs font-semibold text-ink">
              Alternative text
              <input
                type="text"
                value={form.coverImageAlt}
                onChange={(event) =>
                  updateField("coverImageAlt", event.target.value)
                }
                maxLength={200}
                className="mt-2 h-10 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
                placeholder="Describe the image"
              />
            </label>
            {form.coverImageUrl && (
              <button
                type="button"
                onClick={() => {
                  updateCoverImageUrl("");
                  updateField("coverImageAlt", "");
                }}
                className="mt-4 text-xs font-semibold text-accent underline underline-offset-4"
              >
                Remove cover image
              </button>
            )}
          </section>

          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-lg font-semibold text-ink">
              Search appearance
            </h2>
            <label className="mt-4 block text-xs font-semibold text-ink">
              SEO title
              <input
                type="text"
                value={form.seoTitle}
                onChange={(event) => updateField("seoTitle", event.target.value)}
                maxLength={70}
                className="mt-2 h-10 w-full border border-border px-3 text-sm font-normal text-ink outline-none focus:border-accent"
                placeholder="Optional · up to 70 characters"
              />
            </label>
            <label className="mt-4 block text-xs font-semibold text-ink">
              SEO description
              <textarea
                value={form.seoDescription}
                onChange={(event) =>
                  updateField("seoDescription", event.target.value)
                }
                maxLength={170}
                rows={3}
                className="mt-2 w-full resize-y border border-border px-3 py-2 text-sm font-normal leading-5 text-ink outline-none focus:border-accent"
                placeholder="Optional · up to 170 characters"
              />
            </label>
          </section>
        </aside>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Link
          to="/admin/articles"
          className="text-xs font-medium text-muted hover:text-accent"
        >
          Cancel
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {form.status === "published" && (
            <button
              type="button"
              onClick={() => saveArticle("draft")}
              disabled={Boolean(savingStatus)}
              className="inline-flex h-10 items-center gap-2 border border-border bg-surface px-3 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
            >
              Save as draft
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              saveArticle(form.status === "published" ? "published" : "draft")
            }
            disabled={Boolean(savingStatus)}
            className="inline-flex h-10 items-center gap-2 bg-button px-4 text-xs font-semibold text-buttonText hover:bg-accent disabled:opacity-50"
          >
            {savingStatus ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {form.status === "published" ? "Save changes" : "Save draft"}
          </button>
          {form.status !== "published" && (
            <button
              type="button"
              onClick={() => saveArticle("published")}
              disabled={Boolean(savingStatus)}
              className="inline-flex h-10 items-center gap-2 border border-border bg-surface px-3 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
            >
              Publish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ArticleEditor;
