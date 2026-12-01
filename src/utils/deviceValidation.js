import { CONTROLLER_PARAM_FIELDS, SCALE_MODEL_MAP } from "../constants/devices";

const IPV4_PART = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const IPV4_REGEX = new RegExp(`^${IPV4_PART}(?:\\.${IPV4_PART}){3}$`);
const COM_REGEX = /^COM([1-9]\d?)$/i;
const TTY_REGEX = /^(?:\/dev\/)?tty.+$/;

export function isValidIpv4(value) {
  return IPV4_REGEX.test(String(value).trim());
}

export function isValidTcpPort(value) {
  const str = String(value ?? "").trim();
  if (!/^\d+$/.test(str)) return false;
  const num = Number(str);
  return Number.isInteger(num) && num >= 1 && num <= 65535;
}

export function isValidComPort(value) {
  return COM_REGEX.test(String(value).trim());
}

export function isValidSerialPort(value) {
  const s = String(value).trim();
  return COM_REGEX.test(s) || TTY_REGEX.test(s);
}

function validateIpWithOptionalPort(value) {
  const parts = String(value).trim().split(":");
  if (parts.length === 1) {
    return isValidIpv4(parts[0]);
  }
  if (parts.length === 2) {
    return isValidIpv4(parts[0]) && isValidTcpPort(parts[1]);
  }
  return false;
}

export function validateCameraHost(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  const parts = trimmed.split(";").map((p) => p.trim());
  if (parts.length > 2 || parts.some((p) => !isValidIpv4(p))) {
    return "Укажите IP или IP1;IP2";
  }
  return null;
}

export function validatePrinterHost(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  const segments = trimmed.split("+").map((p) => p.trim());
  if (segments.length > 2 || segments.some((seg) => !seg)) {
    return "Укажите IP или IP:port (для резервного — IP+IP)";
  }
  if (segments.length === 1) {
    return validateIpWithOptionalPort(segments[0])
      ? null
      : "Укажите IP или IP:port (для резервного — IP+IP)";
  }
  const bothIps = segments.every((seg) => isValidIpv4(seg));
  return bothIps ? null : "Укажите IP или IP:port (для резервного — IP+IP)";
}

export function validateScaleHost(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  return isValidIpv4(trimmed) ? null : "Укажите корректный IP-адрес";
}

export function validateScaleSqlHost(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  return isValidIpv4(trimmed) ? null : "Укажите корректный IP-адрес SQL-сервера";
}

export function validateControllerPort(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "Укажите COM или IP:port";
  if (isValidComPort(trimmed) || validateIpWithOptionalPort(trimmed)) {
    return null;
  }
  return "Укажите COM или IP:port";
}

export function validateDividerPort(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith(":")) {
    return isValidTcpPort(trimmed.slice(1)) ? null : "Укажите COM или IP-адрес";
  }
  if (isValidComPort(trimmed) || validateIpWithOptionalPort(trimmed)) {
    return null;
  }
  return "Укажите COM или IP-адрес";
}

export function isScaleSerialMode(typeCode, host) {
  const model = SCALE_MODEL_MAP[Number(typeCode)];
  if (!model) return false;
  if (model.channel === "COM") return true;
  if (model.channel === "TCP") return false;
  return !String(host ?? "").trim();
}

export function normalizeScalePort(rawPort, typeCode, host) {
  const trimmed = String(rawPort ?? "").trim();
  const serial = isScaleSerialMode(typeCode, host);

  if (serial) {
    if (!trimmed) return { value: "COM1", error: null };
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      if (n >= 1 && n <= 99) {
        return { value: `COM${n}`, error: null };
      }
      return { value: trimmed, error: "Укажите номер COM-порта от 1 до 99" };
    }
    if (isValidSerialPort(trimmed)) {
      const comMatch = trimmed.match(COM_REGEX);
      return {
        value: comMatch ? `COM${comMatch[1]}` : trimmed,
        error: null,
      };
    }
    return {
      value: trimmed,
      error: "Укажите COM1…COM99, tty… или /dev/tty…",
    };
  }

  // TCP mode
  if (!trimmed) {
    return { value: "21053", error: null };
  }
  if (!isValidTcpPort(trimmed)) {
    return { value: trimmed, error: "Укажите корректный TCP-порт (1…65535)" };
  }
  return { value: trimmed, error: null };
}

function toNonNegInt(val, defaultVal) {
  if (val === "" || val === null || val === undefined) return defaultVal;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return defaultVal;
  return Math.trunc(num);
}

function toOptionalInt(val) {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? Math.trunc(num) : null;
}

export function validateAndPrepareDevice(deviceType, form) {
  const errors = {};
  const trimmedName = String(form.name ?? "").trim();
  if (!trimmedName) {
    errors.name = "Укажите наименование";
  }

  if (deviceType === "camera") {
    const hostErr = validateCameraHost(form.host);
    if (hostErr) errors.host = hostErr;

    const rawPort = String(form.port ?? "").trim();
    const portVal = rawPort === "" ? 23 : Number(rawPort);
    if (rawPort !== "" && !isValidTcpPort(rawPort)) {
      errors.port = "Порт должен быть от 1 до 65535";
    }

    return {
      errors,
      payload: {
        name: trimmedName,
        host: String(form.host ?? "").trim() || null,
        port: portVal,
        use_hikrobot_sdk: Boolean(form.use_hikrobot_sdk),
      },
    };
  }

  if (deviceType === "printer") {
    const hostErr = validatePrinterHost(form.host);
    if (hostErr) errors.host = hostErr;

    const rawPort = String(form.port ?? "").trim();
    const portVal = rawPort === "" ? 9100 : Number(rawPort);
    if (rawPort !== "" && !isValidTcpPort(rawPort)) {
      errors.port = "Порт должен быть от 1 до 65535";
    }

    return {
      errors,
      payload: {
        name: trimmedName,
        host: String(form.host ?? "").trim() || null,
        port: portVal,
        type: Number(form.type ?? 0),
        dpi: toNonNegInt(form.dpi, 300),
        buffer: toNonNegInt(form.buffer, 0),
        preprint_buffer: toNonNegInt(form.preprint_buffer, 0),
      },
    };
  }

  if (deviceType === "scale") {
    const typeCode = Number(form.type ?? 0);
    const hostStr = String(form.host ?? "").trim();
    const hostErr = validateScaleHost(hostStr);
    if (hostErr) errors.host = hostErr;

    const portResult = normalizeScalePort(form.port, typeCode, hostStr);
    if (portResult.error) errors.port = portResult.error;

    const isCheckweigherV1 = typeCode === 1;
    let sqlHost = null;
    let sqlPort = null;
    let sqlDb = null;
    let sqlUser = null;
    let sqlPass = null;
    let unitTemplateId = null;
    let packTemplateId = null;

    if (isCheckweigherV1) {
      const sqlHostStr = String(form.sql_host ?? "").trim();
      const sqlHostErr = validateScaleSqlHost(sqlHostStr);
      if (sqlHostErr) errors.sql_host = sqlHostErr;
      sqlHost = sqlHostStr || null;

      const rawSqlPort = String(form.sql_port ?? "").trim();
      if (rawSqlPort !== "") {
        if (!isValidTcpPort(rawSqlPort)) {
          errors.sql_port = "Порт SQL должен быть от 1 до 65535";
        } else {
          sqlPort = Number(rawSqlPort);
        }
      }

      sqlDb = String(form.sql_db ?? "").trim() || null;
      sqlUser = String(form.sql_user ?? "").trim() || null;
      sqlPass = String(form.sql_pass ?? "") || null;
      unitTemplateId = toOptionalInt(form.unit_template_id);
      packTemplateId = toOptionalInt(form.pack_template_id);
    }

    return {
      errors,
      payload: {
        name: trimmedName,
        type: typeCode,
        host: hostStr || null,
        port: portResult.value,
        sql_host: sqlHost,
        sql_port: sqlPort,
        sql_db: sqlDb,
        sql_user: sqlUser,
        sql_pass: sqlPass,
        unit_template_id: unitTemplateId,
        pack_template_id: packTemplateId,
        brain2_line_name: String(form.brain2_line_name ?? ""),
      },
    };
  }

  if (deviceType === "controller") {
    const portErr = validateControllerPort(form.port);
    if (portErr) errors.port = portErr;

    const slaveIdRaw = form.slave_id;
    if (slaveIdRaw !== "" && slaveIdRaw !== null && slaveIdRaw !== undefined) {
      const n = Number(slaveIdRaw);
      if (!Number.isFinite(n) || n < 0) {
        errors.slave_id = "Минимум 0";
      }
    }

    const payload = {
      name: trimmedName,
      type: String(form.type || "DELTA"),
      port: String(form.port ?? "").trim(),
      slave_id: toNonNegInt(form.slave_id, 1),
      use_queue: Boolean(form.use_queue),
      use_single_sensor: Boolean(form.use_single_sensor),
      using_encoder: Boolean(form.using_encoder),
    };

    CONTROLLER_PARAM_FIELDS.forEach((f) => {
      const raw = form[f.key];
      if (raw !== "" && raw !== null && raw !== undefined) {
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0) {
          errors[f.key] = "Минимум 0";
        }
      }
      payload[f.key] = toNonNegInt(raw, f.defaultValue);
    });

    return { errors, payload };
  }

  if (deviceType === "divider") {
    const portErr = validateDividerPort(form.port);
    if (portErr) errors.port = portErr;

    const delayRaw = form.delay;
    if (delayRaw !== "" && delayRaw !== null && delayRaw !== undefined) {
      const n = Number(delayRaw);
      if (!Number.isFinite(n) || n < 0) {
        errors.delay = "Минимум 0";
      }
    }

    return {
      errors,
      payload: {
        name: trimmedName,
        port: String(form.port ?? "").trim() || ":502",
        delay: toNonNegInt(form.delay, 0),
      },
    };
  }

  return { errors, payload: form };
}
