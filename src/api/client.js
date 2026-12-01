import axios from "axios";
import config from "../config.json";

const CLIENT_ID_STORAGE_KEY = "dmc-installation-id";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let memoryClientId = null;
const pendingGetIdempotencyKeys = new Map();

function generateUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getClientId() {
  try {
    const stored = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (stored && UUID_REGEX.test(stored)) {
      return stored;
    }
    const fresh = generateUuid();
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    if (!memoryClientId) {
      memoryClientId = generateUuid();
    }
    return memoryClientId;
  }
}

export function resolveBaseUrl() {
  const envUrl = import.meta?.env?.VITE_API_BASE_URL;
  const raw = envUrl !== undefined ? envUrl : config.url_api ?? "";
  return String(raw).trim().replace(/\/+$/, "");
}

export function serializeParams(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== "") {
          sp.append(key, String(item));
        }
      });
    } else {
      sp.append(key, String(value));
    }
  });
  return sp.toString();
}

function buildCanonicalUrlKey(url, params) {
  const query = serializeParams(params);
  return query ? `${url}?${query}` : url;
}

export const req = axios.create({
  baseURL: resolveBaseUrl(),
  paramsSerializer: {
    serialize: serializeParams,
  },
});

req.interceptors.request.use((cfg) => {
  const method = (cfg.method || "get").toUpperCase();
  const headers = cfg.headers || {};

  headers["dmc-client-type"] = "WEB";
  headers["dmc-client-id"] = getClientId();

  const urlKey = buildCanonicalUrlKey(cfg.url || "", cfg.params);

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const existingKey =
      headers["Idempotency-Key"] || headers["idempotency-key"];
    const key = existingKey || generateUuid();
    headers["Idempotency-Key"] = key;

    if (method === "PATCH" || method === "PUT") {
      pendingGetIdempotencyKeys.set(urlKey, key);
    }
  } else if (method === "GET") {
    if (pendingGetIdempotencyKeys.has(urlKey)) {
      headers["Idempotency-Key"] = pendingGetIdempotencyKeys.get(urlKey);
      pendingGetIdempotencyKeys.delete(urlKey);
    } else {
      delete headers["Idempotency-Key"];
      delete headers["idempotency-key"];
    }
  }

  if (cfg.data !== undefined && cfg.data !== null) {
    headers["Content-Type"] = "application/json";
  }

  cfg.headers = headers;
  return cfg;
});

function extractErrorMessage(response, fallback) {
  const data = response?.data;
  if (data && typeof data === "object" && typeof data.data === "string" && data.data) {
    return data.data;
  }
  if (typeof data === "string" && data.trim()) {
    return data;
  }
  if (response?.status) {
    return `HTTP ${response.status}`;
  }
  return fallback || "Ошибка запроса";
}

export async function apiRequest(requestConfig) {
  try {
    const response = await req.request(requestConfig);
    const body = response.data;

    if (body === "" || body === null || body === undefined) {
      return null;
    }

    if (typeof body === "object" && Object.hasOwn(body, "success")) {
      if (!body.success) {
        const msg =
          typeof body.data === "string" && body.data
            ? body.data
            : "Запрос отклонён сервером";
        const err = new Error(msg);
        err.serverError = body.error;
        throw err;
      }
      return body.data ?? null;
    }

    return body;
  } catch (error) {
    if (error.response) {
      const msg = extractErrorMessage(error.response, error.message);
      const err = new Error(msg);
      err.status = error.response.status;
      err.serverError = error.response.data?.error;
      throw err;
    }
    throw error;
  }
}

export async function fetchAllPages(url, params = {}) {
  const size = 200;
  let number = 0;
  const allItems = [];
  let totalRecords = 0;

  while (true) {
    const data = await apiRequest({
      method: "GET",
      url,
      params: {
        ...params,
        size,
        number,
      },
    });

    const chunk = Array.isArray(data?.response) ? data.response : [];
    totalRecords = Number(data?.total_records ?? chunk.length);
    allItems.push(...chunk);

    if (chunk.length === 0 || allItems.length >= totalRecords) {
      break;
    }
    number += 1;
  }

  return allItems;
}
