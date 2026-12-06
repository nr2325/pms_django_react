function getCookie(name) {
  const prefix = `${name}=`
  const row = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix))

  if (!row) return null
  return decodeURIComponent(row.slice(prefix.length))
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"])

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

export async function apiFetch(path, { method = "GET", body, headers, ...options } = {}) {
  const requestHeaders = { Accept: "application/json", ...headers }

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json"
  }

  if (!SAFE_METHODS.has(method.toUpperCase())) {
    const csrfToken = getCookie("csrftoken")
    if (csrfToken) requestHeaders["X-CSRFToken"] = csrfToken
  }

  let response
  try {
    response = await fetch(path, {
      method,
      credentials: "include",
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      ...options,
    })
  } catch {
    throw new ApiError(
      "Could not reach the server. Make sure the backend is running.",
      0,
      null,
    )
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    let message =
      response.status === 401
        ? "Invalid username or password."
        : "Something went wrong. Please try again."

    if (data && typeof data === "object") {
      if (typeof data.detail === "string") {
        message = data.detail
      } else {
        const values = Object.values(data)
          .flat()
          .filter((value) => typeof value === "string")
        if (values.length > 0) message = values.join(" ")
      }
    }

    throw new ApiError(message, response.status, data)
  }

  return data
}
