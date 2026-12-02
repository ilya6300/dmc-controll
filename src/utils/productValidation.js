import {
  ARTICLE_OVERRIDE_FIELDS,
  ASSORTMENT_REQUIRED_GROUPS,
  CRPT_TEMPLATE_GROUPS,
  MRP_ALCOHOL_GROUPS,
  MRP_PRICE_GROUP,
  RADIO_GROUP,
  VARIABLE_CHAR_MAP,
  VET_BIO_GROUP,
  VOLUME_REQUIRED_GROUPS,
  VSD_REQUIRED_GROUPS,
  WATER_GROUP,
  createDefaultProductForm,
} from "../constants/products";

const GTIN_REGEX = /^0\d{13}$/;
const DIGITS_ONLY_REGEX = /^\d+$/;
const INN_REGEX = /^\d{10,12}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidGtin(value) {
  return GTIN_REGEX.test(String(value ?? "").trim());
}

export function isVsdRequiredGroup(pg) {
  return VSD_REQUIRED_GROUPS.includes(pg);
}

export function isVetVisibleGroup(pg) {
  return isVsdRequiredGroup(pg) || pg === VET_BIO_GROUP;
}

export function isCrptTemplateVisible(pg) {
  return CRPT_TEMPLATE_GROUPS.includes(pg || "NaN");
}

export function isAutoorderAllowed(pg) {
  return Boolean(pg) && pg !== "NaN";
}

export function getMeasureVolumeLabel(measureUnit) {
  if (measureUnit === "W") return "Вес продукции";
  if (measureUnit === "V") return "Объём продукции";
  return "Объём/вес";
}

export function getContractRole(ownerInn, producerInn) {
  const hasOwner = Boolean(String(ownerInn ?? "").trim());
  const hasProducer = Boolean(String(producerInn ?? "").trim());
  if (!hasOwner && hasProducer) return "producer";
  return "owner";
}

export function applyProductGroupChange(form, nextPg) {
  const pg = nextPg || "NaN";
  let nextVet = form.vet_control;
  if (isVsdRequiredGroup(pg)) {
    nextVet = true;
  } else if (pg !== VET_BIO_GROUP) {
    nextVet = false;
  }

  const next = {
    ...form,
    pg,
    vet_control: nextVet,
  };

  if (pg !== RADIO_GROUP) {
    next.variable_char_type = "";
    next.variable_char_min = "";
    next.variable_char_max = "";
  }

  return next;
}

export function switchContractRole(form, nextRole) {
  const currentRole = form.contract_role === "producer" ? "producer" : "owner";
  if (currentRole === nextRole) return form;
  const currentInn =
    currentRole === "producer" ? form.producer_inn : form.owner_inn;
  return {
    ...form,
    contract_role: nextRole,
    owner_inn: nextRole === "owner" ? currentInn : "",
    producer_inn: nextRole === "producer" ? currentInn : "",
  };
}

export function productApiToForm(product) {
  const defaults = createDefaultProductForm();
  if (!product) return defaults;

  const pg = product.pg || "NaN";
  const contractRole = getContractRole(product.owner_inn, product.producer_inn);

  let autoorderMode = "global";
  let autoorderCustom = "";
  const rawAuto = Number(product.autoorder_amount ?? 0);
  if (rawAuto === -1) {
    autoorderMode = "disabled";
  } else if (rawAuto > 0) {
    autoorderMode = "custom";
    autoorderCustom = String(rawAuto);
  }

  let mrpDisplay = "";
  if (pg === MRP_PRICE_GROUP) {
    mrpDisplay =
      product.mrp !== null && product.mrp !== undefined
        ? String(Number(product.mrp) / 100)
        : "";
  } else if (MRP_ALCOHOL_GROUPS.includes(pg)) {
    mrpDisplay =
      product.mrp !== null && product.mrp !== undefined
        ? String(Number(product.mrp) / 10)
        : "";
  }

  const weightMinKg =
    product.weight_min_g !== null &&
    product.weight_min_g !== undefined &&
    Number(product.weight_min_g) > 0
      ? String(Number(product.weight_min_g) / 1000)
      : "";
  const weightMaxKg =
    product.weight_max_g !== null &&
    product.weight_max_g !== undefined &&
    Number(product.weight_max_g) > 0
      ? String(Number(product.weight_max_g) / 1000)
      : "";

  const volumeLiters =
    product.beer_volume_ml !== null &&
    product.beer_volume_ml !== undefined &&
    Number(product.beer_volume_ml) > 0
      ? String(Number(product.beer_volume_ml) / 1000)
      : "";

  return {
    ...defaults,
    gtin: product.gtin ?? "",
    name: product.name ?? "",
    short_name: product.short_name ?? "",
    type: product.type || "UNIT",
    pg,
    pg_ez: product.pg_ez || "NaN",
    tnved: product.tnved ?? "",
    lifetime: product.lifetime ?? 0,
    lifetime_unit: product.lifetime_unit || "DAYS",
    assortment_number: product.assortment_number ?? "",
    additional_text: product.additional_text ?? "",
    barcode: product.barcode ?? "",
    measure_unit: product.measure_unit || "U",
    package_weight: product.package_weight ?? 0,
    variable_weight: Boolean(product.variable_weight),
    weight_min_kg: weightMinKg,
    weight_max_kg: weightMaxKg,
    volume_liters: volumeLiters,
    mrp_display: mrpDisplay,
    is_imported: Boolean(product.is_imported),
    vet_control: isVsdRequiredGroup(pg)
      ? true
      : pg === VET_BIO_GROUP
        ? Boolean(product.vet_control)
        : false,
    contract_commissioning: Boolean(product.contract_commissioning),
    contract_role: contractRole,
    owner_inn: product.owner_inn ?? "",
    producer_inn: product.producer_inn ?? "",
    crpt_inn: product.crpt_inn ?? "",
    crpt_template_idx: Number(product.crpt_template_idx ?? 0),
    template_id: product.template_id ?? null,
    plain_template_id: product.plain_template_id ?? null,
    factory_number_id: product.factory_number_id ?? null,
    autoorder_mode: autoorderMode,
    autoorder_custom: autoorderCustom,
    auto_send_apply: Boolean(product.auto_send_apply),
    auto_send_introduce: Boolean(product.auto_send_introduce),
    auto_send_aggregate: Boolean(product.auto_send_aggregate),
    auto_export_to_1c: Boolean(product.auto_export_to_1c),
    auto_skip_serialization: Boolean(product.auto_skip_serialization),
    use_data_export: Boolean(product.use_data_export),
    archived: Boolean(product.archived),
    variable_char_type: product.variable_char_type || "",
    variable_char_min:
      product.variable_char_min !== null && product.variable_char_min !== undefined
        ? String(product.variable_char_min)
        : "",
    variable_char_max:
      product.variable_char_max !== null && product.variable_char_max !== undefined
        ? String(product.variable_char_max)
        : "",
  };
}

function parseWeightKgToGrams(rawKg) {
  const str = String(rawKg ?? "").trim().replace(",", ".");
  if (!str) return { value: null, valid: true };
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) return { value: null, valid: false };
  if (num === 0) return { value: null, valid: true };
  return { value: Math.round(num * 1000), valid: true };
}

function countDecimals(numStr) {
  const normalized = String(numStr).trim().replace(",", ".");
  const parts = normalized.split(".");
  return parts[1] ? parts[1].length : 0;
}

export function validateAndPrepareProductScalars(form, { isCreate = false } = {}) {
  const errors = {};
  const gtin = String(form.gtin ?? "").trim();
  const name = String(form.name ?? "").trim();
  const pg = form.pg || "NaN";

  if (isCreate && !isValidGtin(gtin)) {
    errors.gtin = "GTIN должен состоять ровно из 14 цифр и начинаться с 0";
  }

  if (!name) {
    errors.name = "Укажите наименование товара";
  }

  const lifetimeRaw = String(form.lifetime ?? "").trim();
  const lifetime = lifetimeRaw === "" ? 0 : Number(lifetimeRaw);
  if (!Number.isFinite(lifetime) || lifetime < 0) {
    errors.lifetime = "Срок годности не может быть отрицательным";
  }

  const assortment = String(form.assortment_number ?? "").trim();
  if (assortment && !DIGITS_ONLY_REGEX.test(assortment)) {
    errors.assortment_number = "Артикул может содержать только цифры";
  }
  if (ASSORTMENT_REQUIRED_GROUPS.includes(pg) && !assortment) {
    errors.assortment_number = "Артикул обязателен для выбранной товарной группы";
  }

  const additionalText = String(form.additional_text ?? "").trim();
  if (ASSORTMENT_REQUIRED_GROUPS.includes(pg) && !additionalText) {
    errors.additional_text = "Дополнительный текст обязателен для выбранной группы";
  }

  let barcode = String(form.barcode ?? "").trim();
  if (!barcode && isValidGtin(gtin)) {
    barcode = gtin.slice(1);
  }

  const measureUnit = form.measure_unit || "U";
  const packageWeightRaw = String(form.package_weight ?? "").trim();
  const packageWeight = packageWeightRaw === "" ? 0 : Number(packageWeightRaw);
  if (!Number.isFinite(packageWeight) || packageWeight < 0) {
    errors.package_weight = "Вес упаковки не может быть отрицательным";
  }

  let weightMinG = null;
  let weightMaxG = null;
  if (measureUnit === "W") {
    const minRes = parseWeightKgToGrams(form.weight_min_kg);
    const maxRes = parseWeightKgToGrams(form.weight_max_kg);
    if (!minRes.valid) errors.weight_min_kg = "Укажите корректный минимальный вес";
    if (!maxRes.valid) errors.weight_max_kg = "Укажите корректный максимальный вес";
    weightMinG = minRes.value;
    weightMaxG = maxRes.value;
    if (
      weightMinG !== null &&
      weightMaxG !== null &&
      weightMinG > 0 &&
      weightMaxG > 0 &&
      weightMinG > weightMaxG
    ) {
      errors.weight_max_kg = "Максимальный вес не может быть меньше минимального";
    }
  }

  const litersRaw = String(form.volume_liters ?? "").trim().replace(",", ".");
  let beerVolumeMl = 0;
  if (litersRaw !== "") {
    const litersNum = Number(litersRaw);
    if (!Number.isFinite(litersNum) || litersNum < 0) {
      errors.volume_liters = "Укажите корректное число";
    } else {
      beerVolumeMl = Math.round(litersNum * 1000);
    }
  }
  if (VOLUME_REQUIRED_GROUPS.includes(pg) && beerVolumeMl <= 0) {
    errors.volume_liters = "Для пива и безалкогольного пива объём обязателен";
  }

  let mrp = 0;
  const mrpRaw = String(form.mrp_display ?? "").trim().replace(",", ".");
  if (pg === MRP_PRICE_GROUP) {
    const rub = mrpRaw === "" ? 0 : Number(mrpRaw);
    if (!Number.isFinite(rub) || rub <= 0) {
      errors.mrp_display = "Укажите МРЦ в рублях (> 0)";
    } else {
      mrp = Math.round(rub * 100);
    }
  } else if (MRP_ALCOHOL_GROUPS.includes(pg)) {
    if (mrpRaw !== "") {
      const pct = Number(mrpRaw);
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        errors.mrp_display = "Укажите процент спирта от 0 до 100";
      } else {
        mrp = Math.round(pct * 10);
      }
    }
  }

  const contractCommissioning = Boolean(form.contract_commissioning);
  let ownerInn = null;
  let producerInn = null;
  if (contractCommissioning) {
    const role = form.contract_role === "producer" ? "producer" : "owner";
    const activeInn = String(
      role === "producer" ? form.producer_inn : form.owner_inn,
    ).trim();
    if (!INN_REGEX.test(activeInn)) {
      errors.contract_inn = "ИНН должен содержать 10–12 цифр";
    } else if (role === "producer") {
      producerInn = activeInn;
    } else {
      ownerInn = activeInn;
    }
  }

  let vetControl = Boolean(form.vet_control);
  if (isVsdRequiredGroup(pg)) {
    vetControl = true;
  } else if (pg !== VET_BIO_GROUP) {
    vetControl = false;
  }

  let variableCharType = null;
  let variableCharMin = null;
  let variableCharMax = null;
  if (pg === RADIO_GROUP && form.variable_char_type) {
    const spec = VARIABLE_CHAR_MAP[form.variable_char_type];
    if (spec) {
      variableCharType = spec.value;
      const minStr = String(form.variable_char_min ?? "").trim().replace(",", ".");
      const maxStr = String(form.variable_char_max ?? "").trim().replace(",", ".");
      const minVal = Number(minStr);
      const maxVal = Number(maxStr);
      if (minStr === "" || !Number.isFinite(minVal)) {
        errors.variable_char_min = "Укажите минимум характеристики";
      } else if (minVal < spec.min || minVal > spec.max) {
        errors.variable_char_min = `Допустимо от ${spec.min} до ${spec.max}`;
      } else if (countDecimals(minStr) > spec.decimals) {
        errors.variable_char_min = `Максимум знаков после запятой: ${spec.decimals}`;
      }

      if (maxStr === "" || !Number.isFinite(maxVal)) {
        errors.variable_char_max = "Укажите максимум характеристики";
      } else if (maxVal < spec.min || maxVal > spec.max) {
        errors.variable_char_max = `Допустимо от ${spec.min} до ${spec.max}`;
      } else if (countDecimals(maxStr) > spec.decimals) {
        errors.variable_char_max = `Максимум знаков после запятой: ${spec.decimals}`;
      }

      if (!errors.variable_char_min && !errors.variable_char_max) {
        const scale = Math.pow(10, spec.decimals);
        if (Math.round(maxVal * scale) < Math.round(minVal * scale) + 1) {
          errors.variable_char_max = `Максимум должен быть не ниже минимума + ${spec.step}`;
        } else {
          variableCharMin = minVal;
          variableCharMax = maxVal;
        }
      }
    }
  }

  let includeAutoorder = false;
  let autoorderAmount = 0;
  if (isAutoorderAllowed(pg)) {
    includeAutoorder = true;
    if (form.autoorder_mode === "disabled") {
      autoorderAmount = -1;
    } else if (form.autoorder_mode === "custom") {
      const customNum = Number(String(form.autoorder_custom ?? "").trim());
      if (!Number.isInteger(customNum) || customNum <= 0) {
        errors.autoorder_custom = "Укажите целое число больше 0";
      } else {
        autoorderAmount = customNum;
      }
    } else {
      autoorderAmount = 0;
    }
  } else if (!isCreate) {
    includeAutoorder = false;
  }

  const scalarPayload = {
    ...(isCreate ? { gtin } : {}),
    name,
    short_name: String(form.short_name ?? "").trim() || null,
    type: form.type || "UNIT",
    pg,
    pg_ez: form.pg_ez || "NaN",
    tnved: String(form.tnved ?? "").trim() || null,
    lifetime: Number.isFinite(lifetime) ? Math.trunc(lifetime) : 0,
    lifetime_unit: form.lifetime_unit || "DAYS",
    assortment_number: assortment || null,
    additional_text: additionalText || null,
    barcode: barcode || null,
    measure_unit: measureUnit,
    package_weight: Number.isFinite(packageWeight) ? Math.round(packageWeight) : 0,
    variable_weight: measureUnit === "W" ? Boolean(form.variable_weight) : false,
    weight_min_g: weightMinG,
    weight_max_g: weightMaxG,
    beer_volume_ml: beerVolumeMl,
    mrp,
    is_imported: Boolean(form.is_imported),
    vet_control: vetControl,
    contract_commissioning: contractCommissioning,
    owner_inn: ownerInn,
    producer_inn: producerInn,
    crpt_inn: String(form.crpt_inn ?? "").trim() || null,
    crpt_template_idx: Number(form.crpt_template_idx ?? 0),
    template_id: form.template_id ? Number(form.template_id) : null,
    plain_template_id: form.plain_template_id ? Number(form.plain_template_id) : null,
    factory_number_id: form.factory_number_id ? Number(form.factory_number_id) : null,
    ...(includeAutoorder ? { autoorder_amount: autoorderAmount } : {}),
    auto_send_apply: Boolean(form.auto_send_apply),
    auto_send_introduce: Boolean(form.auto_send_introduce),
    auto_send_aggregate: Boolean(form.auto_send_aggregate),
    auto_export_to_1c: Boolean(form.auto_export_to_1c),
    auto_skip_serialization: Boolean(form.auto_skip_serialization),
    use_data_export: Boolean(form.use_data_export),
    archived: Boolean(form.archived),
    variable_char_type: variableCharType,
    variable_char_min: variableCharMin,
    variable_char_max: variableCharMax,
  };

  return {
    errors,
    scalarPayload,
    weightPatchFields: {
      measure_unit: measureUnit,
      weight_min_g: weightMinG,
      weight_max_g: weightMaxG,
    },
  };
}

export function validateAndPrepareAggregates(aggregates = [], gtin = "") {
  const errors = [];
  const items = [];

  aggregates.forEach((aggr, index) => {
    const name = String(aggr.name ?? "").trim();
    const shortName = String(aggr.short_name ?? "").trim();
    const level = Number(aggr.level);
    const size = Number(aggr.size);
    const plainTemplateId = aggr.plain_template_id
      ? Number(aggr.plain_template_id)
      : null;
    const printOnly = Boolean(aggr.print_only);

    if (!name) {
      errors.push(`Фасовка #${index + 1}: укажите полное имя`);
    }
    if (!Number.isInteger(level) || level < 0) {
      errors.push(`Фасовка #${index + 1}: некорректный уровень`);
    }
    if (!Number.isInteger(size) || size <= 0) {
      errors.push(`Фасовка #${index + 1}: количество вложений должно быть > 0`);
    }
    if (printOnly && !plainTemplateId) {
      errors.push(
        `Фасовка «${name || `#${index + 1}`}»: при включённой печати без сериализации нужно выбрать упрощённый шаблон`,
      );
    }

    const payload = {
      gtin,
      level: Number.isInteger(level) ? level : 1,
      name,
      short_name: shortName || name,
      size: Number.isInteger(size) ? size : 1,
      aggr_gtin: level > 0 ? String(aggr.aggr_gtin ?? "").trim() || null : null,
      template_id: aggr.template_id ? Number(aggr.template_id) : null,
      plain_template_id: plainTemplateId,
      code_generator_template_id: aggr.code_generator_template_id
        ? Number(aggr.code_generator_template_id)
        : null,
      print_only: printOnly,
      rows: Number.isFinite(Number(aggr.rows)) ? Math.max(1, Math.trunc(Number(aggr.rows))) : 1,
      width_mm: Number.isFinite(Number(aggr.width_mm)) ? Math.max(0, Number(aggr.width_mm)) : 0,
    };

    items.push({
      _localKey: aggr._localKey,
      id: aggr.id ?? null,
      payload,
    });
  });

  return { errors, items };
}

export function validateAndPrepareControllerParams(
  params = [],
  activeAggregates = [],
  deletedAggregateIds = [],
  localKeyToServerId = new Map(),
) {
  const errors = [];
  const deletedSet = new Set(deletedAggregateIds.map((id) => Number(id)));

  const aggrById = new Map();
  const aggrByLocalKey = new Map();
  activeAggregates.forEach((a) => {
    if (a.id != null) aggrById.set(Number(a.id), a);
    if (a._localKey) aggrByLocalKey.set(a._localKey, a);
  });

  const seenPairsByLevel = new Set();
  const payloadItems = [];

  params.forEach((param, index) => {
    // Исключаем параметры, привязанные к удалённым фасовкам
    if (param.node_id != null && deletedSet.has(Number(param.node_id))) {
      return;
    }

    let resolvedNodeId = param.node_id != null ? Number(param.node_id) : null;
    if (resolvedNodeId === null && param._nodeLocalKey) {
      const mapped = localKeyToServerId.get(param._nodeLocalKey);
      if (mapped != null) {
        resolvedNodeId = Number(mapped);
      }
    }

    let linkedAggr = null;
    if (resolvedNodeId !== null && aggrById.has(resolvedNodeId)) {
      linkedAggr = aggrById.get(resolvedNodeId);
    } else if (param._nodeLocalKey && aggrByLocalKey.has(param._nodeLocalKey)) {
      linkedAggr = aggrByLocalKey.get(param._nodeLocalKey);
    }

    // Если параметр ссылался на фасовку по _nodeLocalKey, но её удалили из черновика
    if (param._nodeLocalKey && !linkedAggr && param.node_id == null) {
      return;
    }

    const nodeName = linkedAggr
      ? String(linkedAggr.name ?? "").trim()
      : String(param.node_name ?? "").trim();

    if (!nodeName) {
      errors.push(`Параметр контроллера #${index + 1}: укажите имя узла (node_name)`);
    }

    const addressType = param.address_type === "coil" ? "coil" : "register";
    const address = Number(param.address);
    const value = Number(param.value);

    if (!Number.isInteger(address) || address < 0) {
      errors.push(`Параметр контроллера #${index + 1}: некорректный адрес`);
    }
    if (!Number.isFinite(value)) {
      errors.push(`Параметр контроллера #${index + 1}: некорректное значение`);
    }

    const levelKey = linkedAggr ? `lvl:${linkedAggr.level}` : "lvl:none";
    const pairKey = `${levelKey}|${addressType}|${address}`;
    if (seenPairsByLevel.has(pairKey)) {
      errors.push(
        `Параметр контроллера #${index + 1}: пара (${addressType}, ${address}) повторяется на одном уровне фасовки`,
      );
    }
    seenPairsByLevel.add(pairKey);

    const item = {
      node_id: resolvedNodeId,
      node_name: nodeName,
      address_type: addressType,
      address,
      value,
      description: String(param.description ?? "").trim() || null,
    };

    if (param.id != null) {
      item.id = Number(param.id);
    }

    payloadItems.push(item);
  });

  return { errors, payloadItems };
}

export function validateAndPrepareCerts(certs = [], gtin = "", pg = "NaN") {
  const errors = [];
  const items = [];

  certs.forEach((cert, index) => {
    const certNumber = String(cert.cert_number ?? "").trim();
    const certDate = String(cert.cert_date ?? "").trim();
    if (!certNumber) {
      errors.push(`Сертификат #${index + 1}: укажите номер`);
    }
    if (!DATE_REGEX.test(certDate)) {
      errors.push(`Сертификат #${index + 1}: укажите дату в формате ГГГГ-ММ-ДД`);
    }

    const payload = {
      gtin,
      cert_type: cert.cert_type || "CONFORMITY_CERTIFICATE",
      cert_number: certNumber,
      cert_date: certDate,
      priority: Number(cert.priority) === 1 ? 1 : 0,
      well_number:
        pg === WATER_GROUP
          ? String(cert.well_number ?? "").trim() || null
          : cert.well_number ?? null,
    };

    items.push({
      cert_id: cert.cert_id ?? null,
      payload,
    });
  });

  return { errors, items };
}

export function validateAndPrepareLicenses(licenses = [], gtin = "") {
  const errors = [];
  const items = [];

  licenses.forEach((lic, index) => {
    const licNumber = String(lic.lic_number ?? "").trim();
    const licDate = String(lic.lic_date ?? "").trim();
    if (!licNumber) {
      errors.push(`Лицензия #${index + 1}: укажите номер`);
    }
    if (!DATE_REGEX.test(licDate)) {
      errors.push(`Лицензия #${index + 1}: укажите дату в формате ГГГГ-ММ-ДД`);
    }

    items.push({
      lic_id: lic.lic_id ?? null,
      payload: {
        gtin,
        lic_number: licNumber,
        lic_date: licDate,
      },
    });
  });

  return { errors, items };
}

export function validateAndPrepareArticles(articles = []) {
  const errors = [];
  const items = [];
  const seenCodes = new Set();

  articles.forEach((art, index) => {
    const code = String(art.code ?? "").trim();
    const name = String(art.name ?? "").trim();
    if (!code) {
      errors.push(`Артикул #${index + 1}: укажите код`);
    } else if (seenCodes.has(code)) {
      errors.push(`Артикул «${code}»: код артикула должен быть уникальным`);
    }
    seenCodes.add(code);

    if (!name) {
      errors.push(`Артикул #${index + 1}: укажите имя`);
    }

    const overrides = {};
    const enabled = art.enabledOverrides || {};
    const values = art.overrideValues || {};

    ARTICLE_OVERRIDE_FIELDS.forEach((field) => {
      if (!enabled[field.key]) return;
      const raw = values[field.key];
      if (field.type === "boolean") {
        overrides[field.key] = Boolean(raw);
      } else if (field.type === "number") {
        const num = raw === "" || raw === null || raw === undefined ? 0 : Number(raw);
        if (!Number.isFinite(num) || num < 0) {
          errors.push(`Артикул «${code || index + 1}»: некорректное значение поля ${field.label}`);
        } else {
          overrides[field.key] = num;
        }
      } else if (field.type === "template" || field.type === "factory") {
        overrides[field.key] = raw ? Number(raw) : null;
      } else if (field.type === "digits") {
        const s = String(raw ?? "").trim();
        if (s && !DIGITS_ONLY_REGEX.test(s)) {
          errors.push(`Артикул «${code || index + 1}»: ${field.label} должен содержать только цифры`);
        }
        overrides[field.key] = s || null;
      } else if (field.type === "inn") {
        const s = String(raw ?? "").trim();
        if (s && !INN_REGEX.test(s)) {
          errors.push(`Артикул «${code || index + 1}»: ${field.label} должен содержать 10–12 цифр`);
        }
        overrides[field.key] = s || null;
      } else {
        overrides[field.key] = String(raw ?? "").trim() || null;
      }
    });

    items.push({
      id: art.id ?? null,
      payload: {
        code,
        name,
        ...(Object.keys(overrides).length > 0 ? { overrides } : { overrides: {} }),
      },
    });
  });

  return { errors, items };
}
