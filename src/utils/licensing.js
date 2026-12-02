/**
 * Декодирует base64 UTF-8 строку `pc_data`.
 * Если строка пустая — возвращает "".
 * Если декодирование не удалось — возвращает исходную строку.
 */
export function decodePcData(pcData) {
  if (pcData === null || pcData === undefined) {
    return "";
  }
  const raw = String(pcData);
  if (!raw.trim()) {
    return "";
  }
  try {
    const binary = atob(raw.trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return raw;
  }
}

/**
 * Приводит дату/дату-время к формату YYYY-MM-DD без времени.
 */
export function formatDateOnly(value) {
  if (!value) return "";
  const str = String(value).trim();
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(str);
  return match ? match[1] : str;
}

/**
 * Считает число целых календарных дней от текущей даты до `validUntil`.
 * Время отбрасывается. Отрицательное значение — ключ уже истёк.
 */
export function getDaysUntilDate(validUntil, now = new Date()) {
  const dateOnly = formatDateOnly(validUntil);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const targetUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((targetUtc - todayUtc) / 86400000);
}

/**
 * Отфильтровывает `available` ключи MACT:
 * ключ считается занятым, если у него заполнен `client_id`
 * или его `pin` совпадает с `licence_key` любого зарегистрированного клиента.
 * Порядок оставшихся ключей сохраняется.
 */
export function filterAvailableLicences(available = [], registeredClients = []) {
  if (!Array.isArray(available)) return [];
  const registeredPins = new Set(
    (Array.isArray(registeredClients) ? registeredClients : [])
      .map((item) => item?.licence_key)
      .filter((key) => typeof key === "string" && key.length > 0),
  );

  return available.filter((lic) => {
    if (!lic) return false;
    if (lic.client_id !== null && lic.client_id !== undefined && String(lic.client_id).trim() !== "") {
      return false;
    }
    if (lic.pin && registeredPins.has(lic.pin)) {
      return false;
    }
    return true;
  });
}

/**
 * Присоединяет данные из `/api/v2/client_licencing/registered` к списку клиентов по `client_id` = `id`.
 */
export function mergeClientsWithRegistered(clients = [], registeredClients = [], now = new Date()) {
  const regMap = new Map();
  for (const reg of Array.isArray(registeredClients) ? registeredClients : []) {
    if (reg && reg.client_id !== undefined && reg.client_id !== null) {
      regMap.set(String(reg.client_id), reg);
    }
  }

  return (Array.isArray(clients) ? clients : []).map((client) => {
    const reg = regMap.get(String(client.id));
    const validUntil = reg?.valid_until ?? null;
    return {
      ...client,
      licence_key: reg?.licence_key || "",
      valid_until: validUntil,
      valid_days: validUntil ? getDaysUntilDate(validUntil, now) : null,
    };
  });
}

/**
 * Формирует текст состояния подписки организации MACT.
 */
export function formatSubscriptionStatus(subscription) {
  if (!subscription || typeof subscription !== "object") {
    return {
      tone: "muted",
      text: "Данные о подписке недоступны",
    };
  }

  const { is_valid: isValid, valid_to: validTo, valid_days: validDays } = subscription;
  const days = typeof validDays === "number" ? validDays : Number(validDays);
  const formattedDate = formatDateOnly(validTo);

  if (isValid && Number.isFinite(days) && days > 0 && formattedDate) {
    return {
      tone: days <= 14 ? "warn" : "ok",
      text: `Подписка активна до ${formattedDate} (осталось дн.: ${days})`,
    };
  }

  if (Number.isFinite(days) && days < 0) {
    return {
      tone: "error",
      text: `Активной подписки нет (истекла ${Math.abs(days)} дн. назад)`,
    };
  }

  return {
    tone: "error",
    text: "Активной подписки нет",
  };
}

/**
 * Форматирует ISO date-time строку для отображения пользователю.
 */
export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("ru-RU");
}

/**
 * Извлекает URL личного кабинета из ответа `MactPersonalAccountSchema`.
 */
export function extractPersonalAccountUrl(payload) {
  if (!payload) return null;
  if (typeof payload === "string") {
    return payload.trim() || null;
  }
  if (typeof payload === "object") {
    const candidate =
      payload.url ||
      payload.link ||
      payload.personal_account_url ||
      payload.href ||
      payload.personal_account;
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }
  return null;
}
