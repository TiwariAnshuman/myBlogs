import axios from "axios";

export const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api",
});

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

export function getApiErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}
