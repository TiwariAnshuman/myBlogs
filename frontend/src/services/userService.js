import { apiClient } from "./api.js";

export async function registerReader(payload) {
  const response = await apiClient.post("/users/register", payload);
  return response.data;
}

export async function loginReader(email, password) {
  const response = await apiClient.post("/users/login", { email, password });
  return response.data;
}

export async function logoutReader() {
  const response = await apiClient.post("/users/logout", {});
  return response.data;
}

export async function getCurrentReader() {
  const response = await apiClient.get("/users/me");
  return response.data;
}

export async function updateReaderProfile(payload) {
  const response = await apiClient.patch("/users/me", payload);
  return response.data;
}

export async function uploadReaderAvatar(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await apiClient.post("/users/me/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}
