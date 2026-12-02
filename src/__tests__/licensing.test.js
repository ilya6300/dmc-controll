import { describe, expect, it } from "vitest";
import {
  decodePcData,
  extractPersonalAccountUrl,
  filterAvailableLicences,
  formatDateOnly,
  formatSubscriptionStatus,
  getDaysUntilDate,
  hasActiveClientLicence,
  mergeClientsWithRegistered,
} from "../utils/licensing";

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

describe("Licensing utilities", () => {
  it("decodes base64 UTF-8 pc_data, returns empty for blank, and falls back to raw on invalid base64", () => {
    expect(decodePcData("")).toBe("");
    expect(decodePcData("   ")).toBe("");
    expect(decodePcData(null)).toBe("");

    const encoded = toBase64Utf8("Станция 1\nCPU: Xeon");
    expect(decodePcData(encoded)).toBe("Станция 1\nCPU: Xeon");

    expect(decodePcData("not-valid-base64!!!")).toBe("not-valid-base64!!!");
  });

  it("extracts YYYY-MM-DD date only without time", () => {
    expect(formatDateOnly("2026-12-31T23:59:59Z")).toBe("2026-12-31");
    expect(formatDateOnly("2026-05-01")).toBe("2026-05-01");
    expect(formatDateOnly("")).toBe("");
  });

  it("calculates whole calendar days until valid_until ignoring time of day", () => {
    const now = new Date(2026, 11, 2, 23, 45, 0); // 2026-12-02 23:45 local
    expect(getDaysUntilDate("2026-12-02T01:00:00Z", now)).toBe(0);
    expect(getDaysUntilDate("2026-12-10T00:00:00Z", now)).toBe(8);
    expect(getDaysUntilDate("2026-11-30T18:30:00Z", now)).toBe(-2);
    expect(getDaysUntilDate("", now)).toBeNull();
  });

  it("filters available licences excluding assigned client_id and registered pins while preserving order", () => {
    const available = [
      { pin: "PIN-1", client_id: null },
      { pin: "PIN-2", client_id: "ws-01" },
      { pin: "PIN-3", client_id: "" },
      { pin: "PIN-4", client_id: null },
      { pin: "PIN-5", client_id: undefined },
    ];
    const registered = [
      { client_id: "ws-02", licence_key: "PIN-3" },
    ];

    const filtered = filterAvailableLicences(available, registered);
    expect(filtered.map((item) => item.pin)).toEqual(["PIN-1", "PIN-4", "PIN-5"]);
  });

  it("merges DMC clients with registered clients by client_id = id", () => {
    const now = new Date(2026, 11, 2, 12, 0, 0);
    const clients = [
      { id: "c-1", name: "Line 1" },
      { id: "c-2", name: "Line 2" },
    ];
    const registered = [
      {
        client_id: "c-1",
        licence_key: "PIN-100",
        valid_until: "2026-12-12T10:00:00Z",
      },
    ];

    const merged = mergeClientsWithRegistered(clients, registered, now);
    expect(merged[0]).toMatchObject({
      id: "c-1",
      licence_key: "PIN-100",
      valid_until: "2026-12-12T10:00:00Z",
      valid_days: 10,
    });
    expect(merged[1]).toMatchObject({
      id: "c-2",
      licence_key: "",
      valid_until: null,
      valid_days: null,
    });
  });

  it("formats subscription status per specification", () => {
    expect(formatSubscriptionStatus(null)).toEqual({
      tone: "muted",
      text: "Данные о подписке недоступны",
    });

    expect(
      formatSubscriptionStatus({
        is_valid: true,
        valid_to: "2027-01-15T00:00:00Z",
        valid_days: 44,
      }),
    ).toEqual({
      tone: "ok",
      text: "Подписка активна до 2027-01-15 (осталось дн.: 44)",
    });

    expect(
      formatSubscriptionStatus({
        is_valid: false,
        valid_to: "2026-11-20",
        valid_days: -12,
      }),
    ).toEqual({
      tone: "error",
      text: "Активной подписки нет (истекла 12 дн. назад)",
    });

    expect(
      formatSubscriptionStatus({
        is_valid: false,
        valid_to: null,
        valid_days: null,
      }),
    ).toEqual({
      tone: "error",
      text: "Активной подписки нет",
    });
  });

  it("extracts safe personal account URL from string or schema object", () => {
    expect(extractPersonalAccountUrl("https://lk.mact.ru/account")).toBe(
      "https://lk.mact.ru/account",
    );
    expect(
      extractPersonalAccountUrl({ personal_account_url: "https://lk.mact.ru" }),
    ).toBe("https://lk.mact.ru");
    expect(extractPersonalAccountUrl("javascript:alert(1)")).toBeNull();
    expect(extractPersonalAccountUrl(null)).toBeNull();
  });

  it("determines active vs no licence status for DMC clients", () => {
    expect(hasActiveClientLicence(null)).toBe(false);
    expect(hasActiveClientLicence({ licence_key: "" })).toBe(false);
    expect(hasActiveClientLicence({ licence_key: "PIN-1", valid_days: 10 })).toBe(true);
    expect(hasActiveClientLicence({ licence_key: "PIN-1", valid_days: 0 })).toBe(true);
    expect(hasActiveClientLicence({ licence_key: "PIN-1", valid_days: -1 })).toBe(false);
    expect(hasActiveClientLicence({ licence_key: "PIN-1", valid_days: null })).toBe(true);
  });
});

