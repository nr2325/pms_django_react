import { apiFetch } from "./client"

export const authApi = {
  csrf: () => apiFetch("/api/auth/csrf/"),

  me: () => apiFetch("/api/auth/me/"),

  login: (username, password) =>
    apiFetch("/api/auth/login/", {
      method: "POST",
      body: { username, password },
    }),

  logout: () => apiFetch("/api/auth/logout/", { method: "POST" }),
}
