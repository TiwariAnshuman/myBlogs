import { apiClient, getApiErrorMessage } from "./services/api.js";

export { apiClient, getApiErrorMessage };

export async function getArticles(params = {}) {
  const response = await apiClient.get("/articles", { params });
  return response.data.data;
}

export async function getArticleBySlug(slug) {
  const response = await apiClient.get(
    `/articles/slug/${encodeURIComponent(slug)}`
  );
  return response.data.data.article;
}

export async function getCategories() {
  const response = await apiClient.get("/categories");
  return response.data.data.categories;
}
