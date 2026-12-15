import { useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  X,
} from "lucide-react";

import { isSafeContentUrl } from "../../../utils/isSafeContentUrl.js";

function ToolbarButton({ editor, label, active = false, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      disabled={!editor}
      className={`inline-flex h-9 min-w-9 items-center justify-center border px-2 text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? "border-accent bg-hover text-accent" : "border-transparent"
      }`}
    >
      {children}
    </button>
  );
}

function EditorToolbar({ editor }) {
  const [dialog, setDialog] = useState("");
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");

  if (!editor) {
    return null;
  }

  function showLinkDialog() {
    setUrl(editor.getAttributes("link").href ?? "");
    setError("");
    setDialog("link");
  }

  function showImageDialog() {
    setUrl("");
    setAlt("");
    setError("");
    setDialog("image");
  }

  function saveLink(event) {
    event.preventDefault();

    if (!isSafeContentUrl(url)) {
      setError("Enter an HTTP(S) URL or a site-relative path.");
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
    setDialog("");
  }

  function saveImage(event) {
    event.preventDefault();

    if (!isSafeContentUrl(url)) {
      setError("Enter an HTTP(S) image URL or a site-relative path.");
      return;
    }

    editor.chain().focus().setImage({ src: url.trim(), alt: alt.trim() }).run();
    setDialog("");
  }

  const groups = [
    {
      label: "Text style",
      buttons: [
        {
          label: "Paragraph",
          active: editor.isActive("paragraph"),
          icon: Pilcrow,
          run: () => editor.chain().focus().setParagraph().run(),
        },
        {
          label: "Heading 1",
          active: editor.isActive("heading", { level: 1 }),
          icon: Heading1,
          run: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        },
        {
          label: "Heading 2",
          active: editor.isActive("heading", { level: 2 }),
          icon: Heading2,
          run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: "Heading 3",
          active: editor.isActive("heading", { level: 3 }),
          icon: Heading3,
          run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        },
      ],
    },
    {
      label: "Inline formatting",
      buttons: [
        {
          label: "Bold",
          active: editor.isActive("bold"),
          icon: Bold,
          run: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: "Italic",
          active: editor.isActive("italic"),
          icon: Italic,
          run: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: "Underline",
          active: editor.isActive("underline"),
          icon: UnderlineIcon,
          run: () => editor.chain().focus().toggleUnderline().run(),
        },
        {
          label: "Code",
          active: editor.isActive("code"),
          icon: Code2,
          run: () => editor.chain().focus().toggleCode().run(),
        },
      ],
    },
    {
      label: "Blocks",
      buttons: [
        {
          label: "Bullet list",
          active: editor.isActive("bulletList"),
          icon: List,
          run: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: "Ordered list",
          active: editor.isActive("orderedList"),
          icon: ListOrdered,
          run: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: "Blockquote",
          active: editor.isActive("blockquote"),
          icon: Quote,
          run: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: "Code block",
          active: editor.isActive("codeBlock"),
          icon: Code2,
          run: () => editor.chain().focus().toggleCodeBlock().run(),
        },
        {
          label: "Horizontal rule",
          active: false,
          icon: Minus,
          run: () => editor.chain().focus().setHorizontalRule().run(),
        },
      ],
    },
    {
      label: "Text alignment",
      buttons: [
        {
          label: "Align left",
          active: editor.isActive({ textAlign: "left" }),
          icon: AlignLeft,
          run: () => editor.chain().focus().setTextAlign("left").run(),
        },
        {
          label: "Align center",
          active: editor.isActive({ textAlign: "center" }),
          icon: AlignCenter,
          run: () => editor.chain().focus().setTextAlign("center").run(),
        },
        {
          label: "Align right",
          active: editor.isActive({ textAlign: "right" }),
          icon: AlignRight,
          run: () => editor.chain().focus().setTextAlign("right").run(),
        },
        {
          label: "Justify",
          active: editor.isActive({ textAlign: "justify" }),
          icon: AlignJustify,
          run: () => editor.chain().focus().setTextAlign("justify").run(),
        },
      ],
    },
  ];

  return (
    <div className="border-b border-border bg-toolbar">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3">
        {groups.map((group) => (
          <div
            key={group.label}
            role="group"
            aria-label={group.label}
            className="flex flex-wrap items-center gap-0.5 border-r border-border pr-2 last:border-r-0 last:pr-0"
          >
            {group.buttons.map(({ label, active, icon: Icon, run }) => (
              <ToolbarButton
                key={label}
                editor={editor}
                label={label}
                active={active}
                onClick={run}
              >
                <Icon size={16} aria-hidden="true" />
              </ToolbarButton>
            ))}
          </div>
        ))}

        <div
          role="group"
          aria-label="Links and images"
          className="flex items-center gap-0.5 border-r border-border pr-2"
        >
          <ToolbarButton
            editor={editor}
            label="Add link"
            active={editor.isActive("link")}
            onClick={showLinkDialog}
          >
            <Link2 size={16} aria-hidden="true" />
          </ToolbarButton>
          {editor.isActive("link") && (
            <ToolbarButton
              editor={editor}
              label="Remove link"
              onClick={() => editor.chain().focus().unsetLink().run()}
            >
              <X size={15} aria-hidden="true" />
            </ToolbarButton>
          )}
          <ToolbarButton
            editor={editor}
            label="Insert image URL"
            onClick={showImageDialog}
          >
            <ImagePlus size={16} aria-hidden="true" />
          </ToolbarButton>
        </div>

        <div
          role="group"
          aria-label="History"
          className="flex items-center gap-0.5"
        >
          <ToolbarButton
            editor={editor}
            label="Undo"
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 size={16} aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            editor={editor}
            label="Redo"
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 size={16} aria-hidden="true" />
          </ToolbarButton>
        </div>
      </div>

      {dialog && (
        <form
          onSubmit={dialog === "link" ? saveLink : saveImage}
          className="grid gap-3 border-t border-border bg-surface px-4 py-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_auto] sm:items-end"
        >
          <label className="block text-xs font-medium text-muted">
            {dialog === "link" ? "Link URL" : "Image URL"}
            <input
              autoFocus
              type="text"
              inputMode="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
              placeholder="https://example.com"
              className="mt-1 h-10 w-full border border-border px-3 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          {dialog === "image" ? (
            <label className="block text-xs font-medium text-muted">
              Alternative text
              <input
                type="text"
                value={alt}
                onChange={(event) => setAlt(event.target.value)}
                maxLength={200}
                className="mt-1 h-10 w-full border border-border px-3 text-sm text-ink outline-none focus:border-accent"
              />
            </label>
          ) : (
            <p className="text-xs leading-5 text-muted">
              Select text first to apply a link to it.
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDialog("")}
              className="h-10 border border-border px-3 text-xs font-medium text-ink hover:bg-paper"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 bg-button px-4 text-xs font-semibold text-buttonText hover:bg-accent"
            >
              {dialog === "link" ? "Apply link" : "Insert image"}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-xs text-accent sm:col-span-3">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export default EditorToolbar;
