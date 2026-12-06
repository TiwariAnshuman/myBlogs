import { apiClient } from "./api.js";

let currentAdminRequest;

export async function loginAdmin(email, password) {
  const response = await apiClient.post("/auth/login", { email, password });
  return response.data;
}

export async function logoutAdmin() {
  const response = await apiClient.post("/auth/logout", {});
  return response.data;
}

export function getCurrentAdmin() {
  if (!currentAdminRequest) {
    currentAdminRequest = apiClient
      .get("/auth/me")
      .then((response) => response.data)
      .finally(() => {
        currentAdminRequest = undefined;
      });
  }

  return currentAdminRequest;
}
