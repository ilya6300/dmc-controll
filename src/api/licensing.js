import { apiRequest, fetchAllPages } from "./client";
import { extractPersonalAccountUrl, formatDateOnly } from "../utils/licensing";

export async function fetchClients({ q = "" } = {}) {
  const params = {};
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }
  return fetchAllPages("/api/v2/clients/", params);
}

export async function fetchClientById(id) {
  return apiRequest({
    method: "GET",
    url: `/api/v2/clients/${encodeURIComponent(id)}`,
  });
}

export async function deleteClients(idClients) {
  return apiRequest({
    method: "DELETE",
    url: "/api/v2/clients/",
    data: {
      id_clients: idClients,
    },
  });
}

export async function fetchRegisteredClients() {
  const data = await apiRequest({
    method: "GET",
    url: "/api/v2/client_licencing/registered",
  });
  return Array.isArray(data) ? data : [];
}

export async function fetchLicenceSnapshot() {
  const data = await apiRequest({
    method: "GET",
    url: "/api/v2/licence_proxy/licences",
    params: { page_size: 200 },
  });
  return {
    used: Array.isArray(data?.used) ? data.used : [],
    available: Array.isArray(data?.available) ? data.available : [],
    org_lic_count: data?.org_lic_count ?? null,
  };
}

export async function registerClientLicence({ clientId, licenceKey, validUntil }) {
  return apiRequest({
    method: "POST",
    url: "/api/v2/client_licencing/register",
    data: {
      client_id: String(clientId),
      licence_key: String(licenceKey),
      valid_until: formatDateOnly(validUntil),
    },
  });
}

export async function unregisterClientLicence(clientId) {
  return apiRequest({
    method: "DELETE",
    url: `/api/v2/client_licencing/register/${encodeURIComponent(clientId)}`,
  });
}

export async function fetchSubscription() {
  return apiRequest({
    method: "GET",
    url: "/api/v2/licence_proxy/subscription",
  });
}

export async function fetchPersonalAccountUrl() {
  const data = await apiRequest({
    method: "GET",
    url: "/api/v2/licence_proxy/personal_account",
  });
  return extractPersonalAccountUrl(data);
}
