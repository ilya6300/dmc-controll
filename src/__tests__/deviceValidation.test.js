import { describe, expect, it } from "vitest";
import {
  validateAndPrepareDevice,
  validateCameraHost,
  validateControllerPort,
  validateDividerPort,
  validatePrinterHost,
  validateScaleHost,
  validateScaleSqlHost,
} from "../utils/deviceValidation";
import { PRINTER_MODELS } from "../constants/devices";

describe("Address validation rules", () => {
  it("validates camera host (IP or IP1;IP2)", () => {
    expect(validateCameraHost("")).toBeNull();
    expect(validateCameraHost("192.168.1.10")).toBeNull();
    expect(validateCameraHost("192.168.1.10;192.168.1.11")).toBeNull();
    expect(validateCameraHost("999.1.1.1")).toBe("Укажите IP или IP1;IP2");
    expect(validateCameraHost("192.168.1.10:80")).toBe("Укажите IP или IP1;IP2");
    expect(validateCameraHost("1.1.1.1;2.2.2.2;3.3.3.3")).toBe(
      "Укажите IP или IP1;IP2",
    );
  });

  it("validates printer host (IP, IP:port, IP+IP)", () => {
    expect(validatePrinterHost("")).toBeNull();
    expect(validatePrinterHost("10.0.0.5")).toBeNull();
    expect(validatePrinterHost("10.0.0.5:9100")).toBeNull();
    expect(validatePrinterHost("10.0.0.5+10.0.0.6")).toBeNull();
    expect(validatePrinterHost("10.0.0.5:99999")).toBe(
      "Укажите IP или IP:port (для резервного — IP+IP)",
    );
    expect(validatePrinterHost("bad-host")).toBe(
      "Укажите IP или IP:port (для резервного — IP+IP)",
    );
  });

  it("validates scale host and sql_host", () => {
    expect(validateScaleHost("")).toBeNull();
    expect(validateScaleHost("192.168.0.1")).toBeNull();
    expect(validateScaleHost("192.168.0.1:5000")).toBe(
      "Укажите корректный IP-адрес",
    );
    expect(validateScaleSqlHost("192.168.0.2")).toBeNull();
    expect(validateScaleSqlHost("invalid")).toBe(
      "Укажите корректный IP-адрес SQL-сервера",
    );
  });

  it("validates controller port (required COMn or IP[:port])", () => {
    expect(validateControllerPort("")).toBe("Укажите COM или IP:port");
    expect(validateControllerPort("COM1")).toBeNull();
    expect(validateControllerPort("COM99")).toBeNull();
    expect(validateControllerPort("COM100")).toBe("Укажите COM или IP:port");
    expect(validateControllerPort("192.168.1.50")).toBeNull();
    expect(validateControllerPort("192.168.1.50:502")).toBeNull();
  });

  it("validates divider port (COMn, :port, IP, IP:port)", () => {
    expect(validateDividerPort(":502")).toBeNull();
    expect(validateDividerPort("COM3")).toBeNull();
    expect(validateDividerPort("192.168.1.2:502")).toBeNull();
    expect(validateDividerPort("bad")).toBe("Укажите COM или IP-адрес");
  });
});

describe("Device payload preparation", () => {
  it("does not contain printer model code 24", () => {
    expect(PRINTER_MODELS.some((m) => m.code === 24)).toBe(false);
  });

  it("normalizes camera defaults and empty host to null", () => {
    const { errors, payload } = validateAndPrepareDevice("camera", {
      name: "  Cam 1  ",
      host: "   ",
      port: "",
      use_hikrobot_sdk: true,
    });
    expect(errors).toEqual({});
    expect(payload).toEqual({
      name: "Cam 1",
      host: null,
      port: 23,
      use_hikrobot_sdk: true,
    });
  });

  it("converts bare number 1..99 to COM{n} for serial scale and clears SQL for non-1 models", () => {
    const { errors, payload } = validateAndPrepareDevice("scale", {
      name: "Весы 1",
      type: 0,
      host: "",
      port: "3",
      sql_host: "192.168.1.100",
      sql_port: "1433",
      sql_db: "db",
      sql_user: "sa",
      sql_pass: "123",
      unit_template_id: 5,
      pack_template_id: 6,
      brain2_line_name: "",
    });
    expect(errors).toEqual({});
    expect(payload.port).toBe("COM3");
    expect(payload.sql_host).toBeNull();
    expect(payload.sql_port).toBeNull();
    expect(payload.sql_db).toBeNull();
    expect(payload.sql_user).toBeNull();
    expect(payload.sql_pass).toBeNull();
    expect(payload.unit_template_id).toBeNull();
    expect(payload.pack_template_id).toBeNull();
    expect(payload.brain2_line_name).toBe("");
  });

  it("rejects bare number outside 1..99 for serial scale", () => {
    const { errors } = validateAndPrepareDevice("scale", {
      name: "Весы",
      type: 0,
      host: "",
      port: "100",
    });
    expect(errors.port).toBeTruthy();
  });

  it("preserves SQL fields only for scale type 1 (Чеквейр) and not type 6", () => {
    const v1 = validateAndPrepareDevice("scale", {
      name: "CW 1",
      type: 1,
      host: "10.0.0.10",
      port: "21053",
      sql_host: "10.0.0.20",
      sql_port: "1433",
      sql_db: "cw",
      unit_template_id: "12",
      pack_template_id: "",
      brain2_line_name: "LineA",
    });
    expect(v1.errors).toEqual({});
    expect(v1.payload.sql_host).toBe("10.0.0.20");
    expect(v1.payload.sql_port).toBe(1433);
    expect(v1.payload.unit_template_id).toBe(12);
    expect(v1.payload.pack_template_id).toBeNull();

    const v6 = validateAndPrepareDevice("scale", {
      name: "CW New",
      type: 6,
      host: "10.0.0.11",
      port: "21053",
      sql_host: "10.0.0.20",
      sql_port: "1433",
      unit_template_id: "12",
    });
    expect(v6.errors).toEqual({});
    expect(v6.payload.sql_host).toBeNull();
    expect(v6.payload.sql_port).toBeNull();
    expect(v6.payload.unit_template_id).toBeNull();
  });

  it("normalizes controller defaults and does not include is_doypack", () => {
    const { errors, payload } = validateAndPrepareDevice("controller", {
      name: "PLC 1",
      type: "DELTA",
      port: "192.168.1.50:502",
    });
    expect(errors).toEqual({});
    expect(payload.slave_id).toBe(1);
    expect(payload.queue_size).toBe(5);
    expect(payload.failed_count).toBe(3);
    expect("is_doypack" in payload).toBe(false);
  });
});
