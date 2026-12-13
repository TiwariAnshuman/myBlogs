import { apiClient } from "./api.js";

export async function getPublicSettings({ signal } = {}) {
  const response = await apiClient.get("/settings", { signal });
  return response.data.data.settings;
}

export async function getAdminSettings({ signal } = {}) {
  const response = await apiClient.get("/admin/settings", { signal });
  return response.data.data.settings;
}

export async function updateAdminSettings(updates) {
  const response = await apiClient.put("/admin/settings", updates);
  return response.data.data.settings;
}
