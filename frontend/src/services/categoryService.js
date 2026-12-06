import { apiClient } from "./api.js";

export async function getCategories({ signal } = {}) {
  const response = await apiClient.get("/categories", { signal });
  return response.data.data.categories;
}

export async function createCategory(category) {
  const response = await apiClient.post("/categories", category);
  return response.data.data.category;
}

export async function updateCategory(id, updates) {
  const response = await apiClient.patch(
    `/categories/${encodeURIComponent(id)}`,
    updates
  );
  return response.data.data.category;
}

export async function deleteCategory(id) {
  const response = await apiClient.delete(
    `/categories/${encodeURIComponent(id)}`
  );
  return response.data.data;
}
