export const PRODUCT_TYPES = [
  { value: "UNIT", label: "Единица (UNIT)" },
  { value: "BUNDLE", label: "Набор (BUNDLE)" },
  { value: "SET", label: "Комплект (SET)" },
  { value: "GROUP", label: "Группа (GROUP)" },
];

export const PRODUCT_TYPE_MAP = Object.fromEntries(
  PRODUCT_TYPES.map((t) => [t.value, t.label]),
);

export const LIFETIME_UNITS = [
  { value: "DAYS", label: "Дни" },
  { value: "MONTHS", label: "Месяцы" },
  { value: "YEARS", label: "Годы" },
];

export const MEASURE_UNITS = [
  { value: "U", label: "Штуки (U)" },
  { value: "W", label: "Вес (W)" },
  { value: "V", label: "Объём (V)" },
];

export const VSD_REQUIRED_GROUPS = [
  "milk",
  "seafood",
  "conserve",
  "petfood",
  "sweets",
  "meat",
  "frozen",
];

export const VET_BIO_GROUP = "bio";
export const VOLUME_REQUIRED_GROUPS = ["beer", "nabeer"];
export const MRP_PRICE_GROUP = "tobacco";
export const MRP_ALCOHOL_GROUPS = ["beer", "chemistry"];
export const ASSORTMENT_REQUIRED_GROUPS = ["ncp", "tobacco", "otp"];
export const WATER_GROUP = "water";
export const RADIO_GROUP = "radio";

export const CRPT_TEMPLATE_GROUPS = [
  "NaN",
  "antiseptic",
  "seafood",
  "vegetableoil",
  "petfood",
  "conserve",
  "chemistry",
  "toys",
  "grocery",
  "construction",
  "autofluids",
  "radio",
  "opticfiber",
  "carparts",
  "cableraw",
  "heater",
  "sweets",
  "fire",
  "bio",
  "meat",
  "frozen",
  "homeware",
  "pyrotechnics",
  "polymer",
];

export const VARIABLE_CHAR_TYPES = [
  { value: "QUANTITY", label: "Количество (QUANTITY)", min: 1, max: 99999999, decimals: 0, step: 1 },
  { value: "WEIGHT", label: "Вес (WEIGHT)", min: 0.00001, max: 999.999, decimals: 5, step: 0.00001 },
  { value: "LENGTH", label: "Длина (LENGTH)", min: 0.00001, max: 999.999, decimals: 5, step: 0.00001 },
  { value: "VOLUME", label: "Объём (VOLUME)", min: 0.00001, max: 999.999, decimals: 5, step: 0.00001 },
];

export const VARIABLE_CHAR_MAP = Object.fromEntries(
  VARIABLE_CHAR_TYPES.map((item) => [item.value, item]),
);

export const CERT_TYPES = [
  { value: "CONFORMITY_CERTIFICATE", label: "Сертификат соответствия" },
  { value: "CONFORMITY_DECLARATION", label: "Декларация соответствия" },
  { value: "STATE_REGISTRATION_CERTIFICATE", label: "Свидетельство о гос. регистрации" },
];

export const ARTICLE_OVERRIDE_FIELDS = [
  { key: "name", label: "Наименование", type: "text", defaultValue: "" },
  { key: "short_name", label: "Описание товара", type: "text", defaultValue: "" },
  { key: "assortment_number", label: "Артикул (только цифры)", type: "digits", defaultValue: "" },
  { key: "additional_text", label: "Текст на этикетке", type: "text", defaultValue: "" },
  { key: "barcode", label: "EAN / штрихкод", type: "text", defaultValue: "" },
  { key: "owner_inn", label: "ИНН владельца", type: "inn", defaultValue: "" },
  { key: "producer_inn", label: "ИНН производителя", type: "inn", defaultValue: "" },
  { key: "mrp", label: "МРЦ / % спирта (сырое число)", type: "number", defaultValue: 0 },
  { key: "lifetime", label: "Срок годности", type: "number", defaultValue: 0 },
  { key: "autoorder_amount", label: "Автозаказ, шт.", type: "number", defaultValue: 0 },
  { key: "beer_volume_ml", label: "Объём, мл", type: "number", defaultValue: 0 },
  { key: "package_weight", label: "Вес упаковки, г", type: "number", defaultValue: 0 },
  { key: "template_id", label: "Шаблон этикетки", type: "template", defaultValue: null },
  { key: "plain_template_id", label: "Упрощённый шаблон", type: "template", defaultValue: null },
  { key: "factory_number_id", label: "Заводской номер", type: "factory", defaultValue: null },
  { key: "vet_control", label: "Подконтрольность ВЕТИС", type: "boolean", defaultValue: false },
  { key: "is_imported", label: "Импорт", type: "boolean", defaultValue: false },
  { key: "auto_send_apply", label: "Автоотправка нанесения", type: "boolean", defaultValue: false },
  { key: "use_data_export", label: "Экспорт данных", type: "boolean", defaultValue: false },
  { key: "auto_send_aggregate", label: "Автоотправка агрегации", type: "boolean", defaultValue: false },
  { key: "auto_send_introduce", label: "Автоотправка ввода в оборот", type: "boolean", defaultValue: false },
  { key: "contract_commissioning", label: "Контрактное производство", type: "boolean", defaultValue: false },
  { key: "auto_skip_serialization", label: "Пропуск сериализации", type: "boolean", defaultValue: false },
];

export function createDefaultProductForm() {
  return {
    gtin: "",
    name: "",
    short_name: "",
    type: "UNIT",
    pg: "NaN",
    pg_ez: "NaN",
    tnved: "",
    lifetime: 0,
    lifetime_unit: "DAYS",
    assortment_number: "",
    additional_text: "",
    barcode: "",
    measure_unit: "U",
    package_weight: 0,
    variable_weight: false,
    weight_min_kg: "",
    weight_max_kg: "",
    volume_liters: "",
    mrp_display: "",
    is_imported: false,
    vet_control: false,
    contract_commissioning: false,
    contract_role: "owner",
    owner_inn: "",
    producer_inn: "",
    crpt_inn: "",
    crpt_template_idx: 0,
    template_id: null,
    plain_template_id: null,
    factory_number_id: null,
    autoorder_mode: "global", // "global" (0) | "disabled" (-1) | "custom" (> 0)
    autoorder_custom: "",
    auto_send_apply: false,
    auto_send_introduce: false,
    auto_send_aggregate: false,
    auto_export_to_1c: false,
    auto_skip_serialization: false,
    use_data_export: false,
    archived: false,
    variable_char_type: "",
    variable_char_min: "",
    variable_char_max: "",
  };
}

export function createDefaultAggregateForm(level = 1) {
  return {
    _localKey: `aggr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    id: null,
    level,
    name: "",
    short_name: "",
    size: 1,
    aggr_gtin: "",
    template_id: null,
    plain_template_id: null,
    code_generator_template_id: null,
    print_only: false,
    rows: 1,
    width_mm: 0,
  };
}

export function createDefaultControllerParamForm() {
  return {
    _localKey: `ctrl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    id: null,
    node_id: null,
    _nodeLocalKey: "",
    node_name: "",
    address_type: "register",
    address: 0,
    value: 0,
    description: "",
  };
}

export function createDefaultCertForm() {
  return {
    _localKey: `cert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    cert_id: null,
    cert_type: "CONFORMITY_CERTIFICATE",
    cert_number: "",
    cert_date: "",
    priority: 0,
    well_number: "",
  };
}

export function createDefaultLicenseForm() {
  return {
    _localKey: `lic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    lic_id: null,
    lic_number: "",
    lic_date: "",
  };
}

export function createDefaultArticleForm() {
  return {
    _localKey: `art-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    id: null,
    code: "",
    name: "",
    enabledOverrides: {},
    overrideValues: Object.fromEntries(
      ARTICLE_OVERRIDE_FIELDS.map((f) => [f.key, f.defaultValue]),
    ),
  };
}
