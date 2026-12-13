import assert from "node:assert/strict";
import test from "node:test";

import {
  getArticleImageReferences,
  getRemovedImagePublicIds,
} from "../src/utils/articleImageAssets.js";

test("collects cover and nested content image assets without duplicates", () => {
  const references = getArticleImageReferences({
    coverImage: { publicId: "myblogs/articles/cover" },
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "image",
              attrs: {
                publicId: "myblogs/content/inline-one",
              },
            },
          ],
        },
        {
          type: "blockquote",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "image",
                  attrs: {
                    publicId: "myblogs/content/inline-one",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  });

  assert.deepEqual(references, [
    { publicId: "myblogs/articles/cover", folder: "articles" },
    { publicId: "myblogs/content/inline-one", folder: "content" },
  ]);
});

test("finds old image assets no longer referenced by the article", () => {
  const removed = getRemovedImagePublicIds(
    [
      { publicId: "myblogs/articles/old-cover", folder: "articles" },
      { publicId: "myblogs/content/removed", folder: "content" },
      { publicId: "myblogs/content/used", folder: "content" },
    ],
    [{ publicId: "myblogs/content/used", folder: "content" }]
  );

  assert.deepEqual(removed, [
    "myblogs/articles/old-cover",
    "myblogs/content/removed",
  ]);
});
