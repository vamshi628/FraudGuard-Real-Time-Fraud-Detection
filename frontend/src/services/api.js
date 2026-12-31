import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const csrfCookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf_access_token="));

  if (
    csrfCookie &&
    ["post", "put", "patch", "delete"].includes(config.method?.toLowerCase())
  ) {
    config.headers["X-CSRF-TOKEN"] = decodeURIComponent(
      csrfCookie.split("=")[1]
    );
  }

  return config;
});

export const getStats = () => API.get("/stats");

export const getTransactions = (prediction = "") =>
  API.get("/transactions", {
    params: prediction ? { prediction } : {},
  });

export const predictFraud = (transactionData) =>
  API.post("/predict", transactionData);

export default API;