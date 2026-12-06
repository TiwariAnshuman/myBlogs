import axios from "axios";

const apiBaseUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    post: {
      "Content-Type": "application/json",
    },
    put: {
      "Content-Type": "application/json",
    },
    patch: {
      "Content-Type": "application/json",
    },
  },
});

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  const serverMessage = error?.response?.data?.message;

  if (serverMessage) {
    return serverMessage;
  }

  if (error?.request || error?.code === "ERR_NETWORK") {
    return "Could not reach the server. Check your connection and try again.";
  }

  return fallback;
}
