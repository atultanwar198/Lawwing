export function createAdminApi({ getToken, onUnauthorized }) {
  async function request(method, path, body, headers = {}) {
    const isFile = body instanceof Blob;
    const response = await fetch(`/api/${path}`, {
      method,
      headers: {
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...(body && !isFile ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body ? (isFile ? body : JSON.stringify(body)) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && path !== "login") {
      onUnauthorized();
      throw new Error("auth");
    }
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  function upload(file) {
    return request("POST", "upload", file, {
      "Content-Type": file.type,
      "X-Filename": encodeURIComponent(file.name),
    }).then((result) => result.url);
  }

  return { request, upload };
}
