import { apiClient } from "./api.js";

export async function getTags({ signal } = {}) {
  const response = await apiClient.get("/tags", { signal });
  return response.data.data.tags;
}

export async function createTag(tag) {
  const response = await apiClient.post("/tags", tag);
  return response.data.data.tag;
}

export async function updateTag(id, updates) {
  const response = await apiClient.patch(
    `/tags/${encodeURIComponent(id)}`,
    updates
  );
  return response.data.data.tag;
}

export async function deleteTag(id) {
  const response = await apiClient.delete(
    `/tags/${encodeURIComponent(id)}`
  );
  return response.data.data;
}
