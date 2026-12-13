function collectContentImageReferences(node, references = []) {
  if (Array.isArray(node)) {
    node.forEach((child) => collectContentImageReferences(child, references));
    return references;
  }

  if (!node || typeof node !== "object") {
    return references;
  }

  const publicId = node.attrs?.publicId;
  if (node.type === "image" && typeof publicId === "string" && publicId.trim()) {
    references.push({
      publicId: publicId.trim(),
      folder: "content",
    });
  }

  if (Array.isArray(node.content)) {
    node.content.forEach((child) =>
      collectContentImageReferences(child, references)
    );
  }

  return references;
}

export function getArticleImageReferences({ coverImage, content } = {}) {
  const references = [];
  const coverPublicId = coverImage?.publicId;

  if (typeof coverPublicId === "string" && coverPublicId.trim()) {
    references.push({
      publicId: coverPublicId.trim(),
      folder: "articles",
    });
  }

  collectContentImageReferences(content, references);

  const uniqueReferences = new Map(
    references.map((reference) => [
      `${reference.folder}:${reference.publicId}`,
      reference,
    ])
  );

  return [...uniqueReferences.values()];
}

export function getRemovedImagePublicIds(previousReferences, nextReferences) {
  const nextPublicIds = new Set(
    nextReferences.map((reference) => reference.publicId)
  );

  return [
    ...new Set(
      previousReferences
        .map((reference) => reference.publicId)
        .filter((publicId) => !nextPublicIds.has(publicId))
    ),
  ];
}
