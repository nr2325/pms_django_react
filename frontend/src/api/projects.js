import { apiFetch } from "./client"

export const projectsApi = {
  list: (options) => apiFetch("/api/projects/", options),

  create: (project) =>
    apiFetch("/api/projects/", {
      method: "POST",
      body: project,
    }),

  update: (id, project) =>
    apiFetch(`/api/projects/${id}/`, {
      method: "PATCH",
      body: project,
    }),

  remove: (id) =>
    apiFetch(`/api/projects/${id}/`, {
      method: "DELETE",
    }),
}
