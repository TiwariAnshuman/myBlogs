import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import CharacterCount from "@tiptap/extension-character-count";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";

import EditorToolbar from "./EditorToolbar.jsx";

const EMPTY_DOCUMENT = { type: "doc", content: [] };

function RichTextEditor({ content = EMPTY_DOCUMENT, onChange }) {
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
      Image.configure({
        allowBase64: false,
      }),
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

  return (
    <section
      aria-label="Article content editor"
      className="tiptap-editor overflow-hidden border border-border bg-white"
    >
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} className="px-5 py-5 sm:px-8 sm:py-7" />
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
