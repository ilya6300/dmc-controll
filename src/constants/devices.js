export const DEVICE_TYPES = [
  {
    type: "camera",
    label: "Камера",
    pluralLabel: "Камеры",
    collection: "/api/v2/cameras/",
    deleteKey: "id_cameras",
  },
  {
    type: "printer",
    label: "Принтер",
    pluralLabel: "Принтеры",
    collection: "/api/v2/printers/",
    deleteKey: "id_printers",
  },
  {
    type: "scale",
    label: "Весы",
    pluralLabel: "Весы",
    collection: "/api/v2/scales/",
    deleteKey: "id_scales",
  },
  {
    type: "controller",
    label: "Контроллер",
    pluralLabel: "Контроллеры",
    collection: "/api/v2/controllers/",
    deleteKey: "id_controllers",
  },
  {
    type: "divider",
    label: "Делитель потока",
    pluralLabel: "Делители потока",
    collection: "/api/v2/divider/",
    deleteKey: "id_dividers",
  },
];

export const DEVICE_TYPE_MAP = Object.fromEntries(
  DEVICE_TYPES.map((item) => [item.type, item]),
);

// Кода 24 нет по спецификации
export const PRINTER_MODELS = [
  { code: 0, name: "GODEX" },
  { code: 1, name: "SAVEMA" },
  { code: 2, name: "LINX" },
  { code: 3, name: "DOMINO" },
  { code: 4, name: "TSPL" },
  { code: 5, name: "LABELPOINT" },
  { code: 6, name: "OLDPRINTER" },
  { code: 7, name: "WINPRINTER" },
  { code: 8, name: "TSPL Desktop" },
  { code: 9, name: "GODEX Old Firmware" },
  { code: 10, name: "LASER" },
  { code: 11, name: "X1JET" },
  { code: 12, name: "Rynan R20" },
  { code: 13, name: "Demi" },
  { code: 14, name: "FC32" },
  { code: 15, name: "DMT50" },
  { code: 16, name: "SmartData X45" },
  { code: 17, name: "SmartData X40" },
  { code: 18, name: "NovXLP514" },
  { code: 19, name: "SAVEMA OLD" },
  { code: 20, name: "SATO" },
  { code: 21, name: "Yeacode" },
  { code: 22, name: "LASER DLC" },
  { code: 23, name: "Laser 100W" },
  { code: 25, name: "FC53" },
  { code: 26, name: "Pokkels Printer" },
  { code: 27, name: "Laser BSL" },
];

export const SCALE_MODELS = [
  { code: 0, name: "Штрих-Slim", channel: "COM" },
  { code: 1, name: "Чеквейр", channel: "TCP", defaultPort: "21053", hasSql: true },
  { code: 2, name: "Штрих 3–6 кг", channel: "COM" },
  { code: 3, name: "МЕР224АФ152", channel: "COM" },
  { code: 4, name: "АТОЛ Марта", channel: "COM" },
  { code: 5, name: "МАССА-К Терм-А", channel: "AUTO" },
  { code: 6, name: "Чеквейр (новый)", channel: "TCP", defaultPort: "21053", hasSql: false },
];

export const SCALE_MODEL_MAP = Object.fromEntries(
  SCALE_MODELS.map((m) => [m.code, m]),
);

export const CONTROLLER_TYPES = ["DELTA", "SIEMENS", "XINJE"];

export const CONTROLLER_PARAM_FIELDS = [
  { key: "queue_size", label: "Размер очереди команд (queue_size)", defaultValue: 5 },
  { key: "failed_count", label: "Ошибок до остановки (failed_count)", defaultValue: 3 },
  { key: "pusher_delay", label: "Задержка толкателя, мс (pusher_delay)", defaultValue: 1 },
  { key: "pusher_time", label: "Время работы толкателя, мс (pusher_time)", defaultValue: 0 },
  { key: "long_siren_time", label: "Длинный сигнал, мс (long_siren_time)", defaultValue: 1 },
  { key: "short_siren_time", label: "Короткий сигнал, мс (short_siren_time)", defaultValue: 1 },
  { key: "trigger_filter_delay", label: "Фильтр дребезга триггера, мс (trigger_filter_delay)", defaultValue: 0 },
  { key: "tact_to_serve", label: "Такт обслуживания (tact_to_serve)", defaultValue: 2 },
  { key: "tact_to_read", label: "Такт чтения (tact_to_read)", defaultValue: 2 },
  { key: "queue_one", label: "Смещение очереди 1 (queue_one)", defaultValue: 5 },
  { key: "queue_two", label: "Смещение очереди 2 (queue_two)", defaultValue: 5 },
  { key: "rst_print", label: "Сброс задания печати (rst_print)", defaultValue: 5 },
  { key: "print_job", label: "Регистр задания печати (print_job)", defaultValue: 5 },
  { key: "print_delay", label: "Задержка печати, мс (print_delay)", defaultValue: 5 },
  { key: "queue_step", label: "Шаг очереди (queue_step)", defaultValue: 5 },
  { key: "coil_step", label: "Шаг coil-регистра (coil_step)", defaultValue: 5 },
];

export function createDefaultDevice(deviceType) {
  switch (deviceType) {
    case "camera":
      return {
        name: "",
        host: "",
        port: 23,
        use_hikrobot_sdk: false,
      };
    case "printer":
      return {
        name: "",
        host: "",
        port: 9100,
        type: 0,
        dpi: 300,
        buffer: 0,
        preprint_buffer: 0,
      };
    case "scale":
      return {
        name: "",
        type: 0,
        host: "",
        port: "COM1",
        sql_host: "",
        sql_port: "",
        sql_db: "",
        sql_user: "",
        sql_pass: "",
        unit_template_id: "",
        pack_template_id: "",
        brain2_line_name: "",
      };
    case "controller": {
      const base = {
        name: "",
        type: "DELTA",
        port: "",
        slave_id: 1,
        use_queue: false,
        use_single_sensor: false,
        using_encoder: false,
      };
      CONTROLLER_PARAM_FIELDS.forEach((f) => {
        base[f.key] = f.defaultValue;
      });
      return base;
    }
    case "divider":
      return {
        name: "",
        port: ":502",
        delay: 0,
      };
    default:
      return { name: "" };
  }
}
