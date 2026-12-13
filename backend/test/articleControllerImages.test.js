import assert from "node:assert/strict";
import test from "node:test";

import Admin from "../src/models/Admin.js";
import Article from "../src/models/Article.js";
import ImageAsset from "../src/models/ImageAsset.js";
import { createArticle } from "../src/controllers/articleController.js";

const adminId = "64f000000000000000000002";
const articleId = "64f000000000000000000003";

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function createArticleQuery(article) {
  return {
    select() {
      return this;
    },
    populate() {
      return this;
    },
    lean: async () => article,
  };
}

function createRequest(publicId) {
  return {
    admin: { _id: adminId },
    body: {
      title: "Test article",
      slug: "test-article",
      excerpt: "An article used to test image ownership.",
      content: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "image",
                attrs: {
                  src: "https://untrusted.example/content.jpg",
                  alt: "Inline image",
                  publicId: "myblogs/content/inline-image",
                },
              },
            ],
          },
        ],
      },
      coverImage: {
        url: "https://untrusted.example/cover.jpg",
        publicId,
        alt: "Cover image",
      },
      status: "draft",
    },
  };
}

test("article creation verifies image ownership and uses registry delivery URLs", async () => {
  const originals = {
    adminExists: Admin.exists,
    articleCreate: Article.create,
    articleFindById: Article.findById,
    imageAssetFind: ImageAsset.find,
  };
  const savedArticle = {};
  const assets = [
    {
      publicId: "myblogs/articles/cover",
      folder: "articles",
      url: "https://res.cloudinary.com/test/image/upload/cover",
    },
    {
      publicId: "myblogs/content/inline-image",
      folder: "content",
      url: "https://res.cloudinary.com/test/image/upload/inline",
    },
  ];

  Admin.exists = async () => true;
  Article.create = async (data) => {
    Object.assign(savedArticle, data);
    return { _id: articleId };
  };
  Article.findById = () =>
    createArticleQuery({ ...savedArticle, _id: articleId });
  ImageAsset.find = (filter) => {
    assert.equal(String(filter.owner), adminId);
    return {
      select: () => ({
        lean: async () => assets,
      }),
    };
  };

  try {
    const response = createResponse();
    await createArticle(createRequest("myblogs/articles/cover"), response);

    assert.equal(response.statusCode, 201);
    assert.equal(
      savedArticle.coverImage.url,
      "https://res.cloudinary.com/test/image/upload/cover"
    );
    assert.equal(
      savedArticle.content.content[0].content[0].attrs.src,
      "https://res.cloudinary.com/test/image/upload/inline"
    );
    assert.deepEqual(savedArticle.cloudinaryPublicIds, [
      "myblogs/articles/cover",
      "myblogs/content/inline-image",
    ]);
  } finally {
    Admin.exists = originals.adminExists;
    Article.create = originals.articleCreate;
    Article.findById = originals.articleFindById;
    ImageAsset.find = originals.imageAssetFind;
  }
});

test("article creation rejects image assets not owned in the permitted folder", async () => {
  const originals = {
    adminExists: Admin.exists,
    articleCreate: Article.create,
    imageAssetFind: ImageAsset.find,
  };
  let createCalled = false;

  Admin.exists = async () => true;
  Article.create = async () => {
    createCalled = true;
  };
  ImageAsset.find = () => ({
    select: () => ({
      lean: async () => [],
    }),
  });

  try {
    const response = createResponse();
    await createArticle(
      createRequest("myblogs/articles/not-owned"),
      response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(createCalled, false);
  } finally {
    Admin.exists = originals.adminExists;
    Article.create = originals.articleCreate;
    ImageAsset.find = originals.imageAssetFind;
  }
});
