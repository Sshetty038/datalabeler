const BASE_URL = "http://localhost:5000/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (username, role) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ username, role }) }),

  getDatasets: () => request("/datasets"),

  createDataset: (name, ownerId) =>
    request("/datasets", { method: "POST", body: JSON.stringify({ name, ownerId }) }),

  uploadTexts: (datasetId, texts) =>
    request(`/datasets/${datasetId}/datapoints/bulk`, {
      method: "POST",
      body: JSON.stringify({ texts }),
    }),

  getProgress: (datasetId) => request(`/datasets/${datasetId}/progress`),

  getNextDataPoint: (datasetId) => request(`/datasets/${datasetId}/next`),

  submitLabel: (dataPointId, label, userId) =>
    request(`/datapoints/${dataPointId}`, {
      method: "PATCH",
      body: JSON.stringify({ label, userId }),
    }),
};
