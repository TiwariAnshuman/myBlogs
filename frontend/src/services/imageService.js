import { apiClient } from "./api.js";

export async function getAdminImages({ folder } = {}, { signal } = {}) {
  const response = await apiClient.get("/admin/upload", {
    params: folder ? { folder } : {},
    signal,
  });
  return response.data.data.assets;
}

export async function uploadAdminImage(file, folder, onProgress) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("folder", folder);

  const response = await apiClient.post("/admin/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress(event) {
      if (event.total) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    },
  });

  return response.data.data.asset;
}

export async function deleteAdminImage(assetId) {
  const response = await apiClient.delete(
    `/admin/upload/${encodeURIComponent(assetId)}`
  );
  return response.data.data;
}
