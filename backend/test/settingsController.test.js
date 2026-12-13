import assert from "node:assert/strict";
import test from "node:test";

import ImageAsset from "../src/models/ImageAsset.js";
import SiteSettings from "../src/models/SiteSettings.js";
import {
  getPublicSettings,
  updateAdminSettings,
} from "../src/controllers/settingsController.js";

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

test("public settings expose About image URLs and alt text only", async () => {
  const originalFindOne = SiteSettings.findOne;
  const databaseSettings = {
    aboutProfileImage: {
      url: "https://res.cloudinary.com/example/image/upload/profile",
      publicId: "myblogs/about/profile",
      alt: "Portrait",
    },
    aboutAdditionalImage: {
      url: "https://res.cloudinary.com/example/image/upload/about",
      publicId: "myblogs/about/about",
      alt: "About the author",
    },
    logo: {
      url: "https://res.cloudinary.com/example/image/upload/logo",
      publicId: "myblogs/branding/logo",
      alt: "Anshuman Tiwari",
    },
    favicon: {
      url: "https://res.cloudinary.com/example/image/upload/favicon",
      publicId: "myblogs/branding/favicon",
    },
    socialLinks: {
      instagram: "https://www.instagram.com/example/",
      x: "https://x.com/example",
      linkedin: "https://www.linkedin.com/in/example/",
      email: "hello@example.com",
    },
  };
  const response = createResponse();

  SiteSettings.findOne = () => ({
    lean: async () => databaseSettings,
  });

  try {
    await getPublicSettings({}, response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data.settings, {
      aboutProfileImage: {
        url: databaseSettings.aboutProfileImage.url,
        alt: databaseSettings.aboutProfileImage.alt,
      },
      aboutAdditionalImage: {
        url: databaseSettings.aboutAdditionalImage.url,
        alt: databaseSettings.aboutAdditionalImage.alt,
      },
      logo: {
        url: databaseSettings.logo.url,
        alt: databaseSettings.logo.alt,
      },
      favicon: {
        url: databaseSettings.favicon.url,
      },
      socialLinks: databaseSettings.socialLinks,
    });
    assert.equal(JSON.stringify(response.body).includes("publicId"), false);
  } finally {
    SiteSettings.findOne = originalFindOne;
  }
});

test("social profile updates persist configured URLs without image identifiers", async () => {
  const originalSettingsUpdate = SiteSettings.findOneAndUpdate;
  const adminId = "64f000000000000000000002";
  const socialLinks = {
    instagram: "https://www.instagram.com/example/",
    x: "https://x.com/example",
    linkedin: "https://www.linkedin.com/in/example/",
    email: "hello@example.com",
  };
  const response = createResponse();
  let savedUpdate;

  SiteSettings.findOneAndUpdate = (filter, update, options) => {
    savedUpdate = { filter, update, options };
    return {
      lean: async () => ({
        socialLinks,
      }),
    };
  };

  try {
    await updateAdminSettings(
      {
        body: { socialLinks },
        admin: { _id: adminId },
      },
      response
    );

    assert.deepEqual(savedUpdate.filter, { key: "main" });
    assert.deepEqual(savedUpdate.update.$set.socialLinks, socialLinks);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data.settings.socialLinks, socialLinks);
  } finally {
    SiteSettings.findOneAndUpdate = originalSettingsUpdate;
  }
});

test("social profile updates reject non-HTTPS or mismatched profile domains", async () => {
  const originalSettingsUpdate = SiteSettings.findOneAndUpdate;
  let databaseUpdated = false;
  const response = createResponse();

  SiteSettings.findOneAndUpdate = () => {
    databaseUpdated = true;
    throw new Error("Invalid social links reached the database.");
  };

  try {
    await updateAdminSettings(
      {
        body: {
          socialLinks: {
            instagram: "https://example.com/someone",
            x: "http://x.com/someone",
            linkedin: "",
            email: "",
          },
        },
        admin: { _id: "64f000000000000000000002" },
      },
      response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(databaseUpdated, false);
  } finally {
    SiteSettings.findOneAndUpdate = originalSettingsUpdate;
  }
});

test("social profile updates reject invalid email addresses", async () => {
  const originalSettingsUpdate = SiteSettings.findOneAndUpdate;
  let databaseUpdated = false;
  const response = createResponse();

  SiteSettings.findOneAndUpdate = () => {
    databaseUpdated = true;
    throw new Error("Invalid email reached the database.");
  };

  try {
    await updateAdminSettings(
      {
        body: {
          socialLinks: {
            instagram: "",
            x: "",
            linkedin: "",
            email: "not-an-email",
          },
        },
        admin: { _id: "64f000000000000000000002" },
      },
      response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(databaseUpdated, false);
  } finally {
    SiteSettings.findOneAndUpdate = originalSettingsUpdate;
  }
});

test("branding settings resolve assets owned by the admin in the branding folder", async () => {
  const originalFindOne = ImageAsset.findOne;
  const adminId = "64f000000000000000000002";
  let assetQuery;
  const response = createResponse();

  ImageAsset.findOne = (query) => {
    assetQuery = query;
    return {
      select() {
        return this;
      },
      lean: async () => null,
    };
  };

  try {
    await updateAdminSettings(
      {
        body: {
          logo: {
            assetId: "64f000000000000000000003",
            alt: "Website logo",
          },
        },
        admin: { _id: adminId },
      },
      response
    );

    assert.equal(response.statusCode, 404);
    assert.equal(assetQuery.owner, adminId);
    assert.equal(assetQuery.folder, "branding");
  } finally {
    ImageAsset.findOne = originalFindOne;
  }
});

test("branding updates reject client-supplied Cloudinary identifiers", async () => {
  const originalFindOne = ImageAsset.findOne;
  const response = createResponse();
  let databaseQueried = false;
  ImageAsset.findOne = () => {
    databaseQueried = true;
    throw new Error("Untrusted update reached the database.");
  };

  try {
    await updateAdminSettings(
      {
        body: {
          logo: {
            assetId: "64f000000000000000000003",
            alt: "Website logo",
            publicId: "myblogs/branding/other-admin-logo",
          },
        },
        admin: { _id: "64f000000000000000000002" },
      },
      response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(databaseQueried, false);
  } finally {
    ImageAsset.findOne = originalFindOne;
  }
});

test("branding settings persist URLs and public IDs from the owned asset record", async () => {
  const originalImageFindOne = ImageAsset.findOne;
  const originalImageFind = ImageAsset.find;
  const originalSettingsUpdate = SiteSettings.findOneAndUpdate;
  const adminId = "64f000000000000000000002";
  const assetId = "64f000000000000000000003";
  const asset = {
    _id: assetId,
    url: "https://res.cloudinary.com/example/image/upload/logo",
    publicId: "myblogs/branding/logo",
    folder: "branding",
  };
  const response = createResponse();
  let savedUpdate;

  ImageAsset.findOne = () => ({
    select() {
      return this;
    },
    lean: async () => asset,
  });
  ImageAsset.find = () => ({
    select() {
      return this;
    },
    lean: async () => [asset],
  });
  SiteSettings.findOneAndUpdate = (filter, update, options) => {
    savedUpdate = { filter, update, options };
    return {
      lean: async () => ({
        aboutProfileImage: {},
        aboutAdditionalImage: {},
        logo: {
          url: asset.url,
          publicId: asset.publicId,
          alt: "Journal logo",
        },
        favicon: {},
      }),
    };
  };

  try {
    await updateAdminSettings(
      {
        body: {
          logo: { assetId, alt: "Journal logo" },
        },
        admin: { _id: adminId },
      },
      response
    );

    assert.deepEqual(savedUpdate.filter, { key: "main" });
    assert.equal(savedUpdate.options.upsert, true);
    assert.deepEqual(savedUpdate.update.$set.logo, {
      url: asset.url,
      publicId: asset.publicId,
      alt: "Journal logo",
    });
    assert.deepEqual(response.body.data.settings.logo, {
      url: asset.url,
      publicId: asset.publicId,
      alt: "Journal logo",
      assetId,
    });
  } finally {
    ImageAsset.findOne = originalImageFindOne;
    ImageAsset.find = originalImageFind;
    SiteSettings.findOneAndUpdate = originalSettingsUpdate;
  }
});
