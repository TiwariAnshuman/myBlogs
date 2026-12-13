import { apiClient } from "./api.js";

export async function getAdminArticles(
  { page = 1, limit = 10, status = "all", category, title, sort = "newest" } = {},
  { signal } = {}
) {
  const params = { page, limit, status, sort };

  if (category) {
    params.category = category;
  }

  if (title) {
    params.title = title;
  }

  const response = await apiClient.get("/admin/articles", {
    params,
    signal,
  });

  return response.data.data;
}

export async function getAdminArticleById(id, { signal } = {}) {
  const response = await apiClient.get(
    `/admin/articles/${encodeURIComponent(id)}`,
    { signal }
  );
  return response.data.data.article;
}

export async function createArticle(article) {
  const response = await apiClient.post("/articles", article);
  return response.data.data.article;
}

export async function updateArticle(id, updates) {
  const response = await apiClient.patch(`/articles/${encodeURIComponent(id)}`, updates);
  return {
    ...response.data.data.article,
    imageCleanup: response.data.data.imageCleanup,
  };
}

export async function publishArticle(id) {
  return updateArticle(id, { status: "published" });
}

export async function unpublishArticle(id) {
  return updateArticle(id, { status: "draft" });
}

export async function deleteArticle(id) {
  const response = await apiClient.delete(`/articles/${encodeURIComponent(id)}`);
  return response.data.data;
}
