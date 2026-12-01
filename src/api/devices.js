import { apiRequest, fetchAllPages } from "./client";
import { DEVICE_TYPE_MAP } from "../constants/devices";

function getCollectionMeta(deviceType) {
  const meta = DEVICE_TYPE_MAP[deviceType];
  if (!meta) {
    throw new Error(`Неизвестный тип устройства: ${deviceType}`);
  }
  return meta;
}

function itemUrl(collection, id) {
  return `${collection.replace(/\/+$/, "")}/${id}`;
}

export async function fetchDevices({ q = "", types = [] } = {}) {
  const params = {};
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }
  if (Array.isArray(types) && types.length > 0) {
    params.types = types;
  }
  return fetchAllPages("/api/v2/devices/", params);
}

export async function fetchDevicesLookup({ q = "", types = [] } = {}) {
  const params = {};
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }
  if (Array.isArray(types) && types.length > 0) {
    params.types = types;
  }
  return fetchAllPages("/api/v2/devices/lookup", params);
}

export async function fetchScalesForSelect({ q = "", modelType = null } = {}) {
  const params = {};
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.q = trimmedQ;
  }
  const items = await fetchAllPages("/api/v2/scales/", params);
  if (modelType === null || modelType === undefined) {
    return items;
  }
  return items.filter((item) => Number(item.type) === Number(modelType));
}

export async function fetchDeviceById(deviceType, id) {
  const { collection } = getCollectionMeta(deviceType);
  return apiRequest({
    method: "GET",
    url: itemUrl(collection, id),
  });
}

export async function createDevice(deviceType, payload) {
  const { collection } = getCollectionMeta(deviceType);
  return apiRequest({
    method: "POST",
    url: collection,
    data: payload,
  });
}

export async function updateDevice(deviceType, id, payload) {
  const { collection } = getCollectionMeta(deviceType);
  return apiRequest({
    method: "PATCH",
    url: itemUrl(collection, id),
    data: payload,
  });
}

export async function deleteDevicesByType(deviceType, ids) {
  const { collection, deleteKey } = getCollectionMeta(deviceType);
  return apiRequest({
    method: "DELETE",
    url: collection,
    data: {
      [deleteKey]: ids,
    },
  });
}
