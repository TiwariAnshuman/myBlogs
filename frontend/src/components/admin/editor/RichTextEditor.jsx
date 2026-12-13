import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import CharacterCount from "@tiptap/extension-character-count";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";

import ImageUploadField from "../ImageUploadField.jsx";
import EditorToolbar from "./EditorToolbar.jsx";

const EMPTY_DOCUMENT = { type: "doc", content: [] };

function RichTextEditor({ content = EMPTY_DOCUMENT, onChange }) {
  const [imageAlt, setImageAlt] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: false,
      }),
      Image.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            publicId: {
              default: null,
              parseHTML: (element) => element.getAttribute("data-public-id"),
              renderHTML: (attributes) =>
                attributes.publicId
                  ? { "data-public-id": attributes.publicId }
                  : {},
            },
          };
        },
      }).configure({ allowBase64: false }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
      }),
      Placeholder.configure({
        placeholder: "Begin with a thought, a scene, or a question…",
      }),
      CharacterCount,
    ],
    content,
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getJSON());
    },
    editorProps: {
      attributes: {
        "aria-label": "Article body",
        class: "tiptap focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (
      editor &&
      content &&
      JSON.stringify(editor.getJSON()) !== JSON.stringify(content)
    ) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  function insertUploadedImage(asset) {
    if (!editor) {
      return;
    }

    editor
      .chain()
      .focus()
      .setImage({
        src: asset.url,
        alt: imageAlt.trim(),
        publicId: asset.publicId,
      })
      .run();
    setImageAlt("");
  }

  return (
    <section
      aria-label="Article content editor"
      className="tiptap-editor overflow-hidden border border-border bg-surface"
    >
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} className="px-5 py-5 sm:px-8 sm:py-7" />
      {editor && (
        <div className="border-t border-border">
          <label className="block px-4 pt-4 text-xs font-semibold text-ink">
            Alternative text for the next uploaded image
            <input
              type="text"
              value={imageAlt}
              onChange={(event) => setImageAlt(event.target.value)}
              maxLength={200}
              className="mt-2 h-10 w-full border border-border bg-surface px-3 text-sm font-normal text-ink outline-none focus:border-accent"
              placeholder="Describe the image"
            />
          </label>
          <ImageUploadField
            folder="content"
            onUploaded={insertUploadedImage}
            compact
            compactLabel="article content"
          />
        </div>
      )}
      <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-muted">
        <span>Formatting is saved with the article.</span>
        <span aria-live="polite">
          {editor?.storage.characterCount.characters() ?? 0} characters
        </span>
      </div>
    </section>
  );
}

export default RichTextEditor;
