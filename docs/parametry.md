# Параметры сервера

Глобальные настройки маркировки и несколько служебных конфигураций, которые не принадлежат линии или продукту. Часть лежит в таблице `marking_options` (пара ключ–значение), часть — в ini-конфигурации сервера, часть — в своих справочниках.

Режим slave прячет четыре ключа маркировки: пути экспорта и ВСД и сохранение PDF. Остальные ключи пишутся и в slave.

## Пакет настроек маркировки

Чтение одним запросом: `GET /api/v2/marking_options/settings_bundle`.

Запись: `POST /api/v2/marking_options/batch`, тело `{ "settings": [ { "name", "value" } ] }`. Ответ `{ "updated" }`. Свой ключ идемпотентности эта запись не выбирает: клиент всё равно ставит `Idempotency-Key` на любой `POST`, см. [transport.md](./transport.md).

В общем пакете `value` уходит тем типом, каким поле лежит в записи: bool, число или строка. Очистка кодов — исключение: туда пишутся строки `"true"` / `"false"`, число дней и часов и время `HH:MM`. Включением считается только текст `true` без учёта регистра; любая другая строка — выключено. Время, не попавшее в `Ч:ММ` или `ЧЧ:ММ` (часы 0…23), заменяется на `03:00`.

Один ключ: `GET /api/v2/marking_options/value/{options_name}` → `{ "options_name", "options_value" }`. 404 для ключей очистки кодов считается пустым значением.

| Ключ | Тип в пакете | По умолчанию в контракте | Смысл |
| --- | --- | --- | --- |
| `use_special_numbers` | boolean | false | Специальные номера |
| `batch_number_mandatory` | boolean | false | Партия обязательна |
| `use_batch_number_template` | boolean | false | Собирать номер партии по шаблону |
| `batch_template` | string | пусто | Шаблон партии, см. ниже |
| `dm_lifetime_days` | number | 0 | Срок жизни кода, дни |
| `dm_lifetime_warning_days` | number | 0 | За сколько дней предупреждать |
| `gln` | string | пусто | GLN организации. Без него нельзя выбрать генератор SSCC (код 2) на уровне агрегации |
| `tasks_limit` | number | 0 | Предел числа заданий |
| `man_date_switch_enabled` | boolean | false | Переключать дату производства по времени |
| `man_date_switch_time` | string | пусто | Время переключения |
| `minimal_culling_grade` | string | пусто, панель подставляет **E** | Минимальный класс кода, который ещё не брак. Допустимые буквы: `A`, `B`, `C`, `D`, `E`, `F` |
| `sscc_with_ai00_enabled` | boolean | true | SSCC с идентификатором применения 00 |
| `sscc_generate_on_new_task` | boolean | false | Выдавать SSCC при создании задания |
| `dm_is_introduced_option` | boolean | false | Считать код уже введённым в оборот |
| `calculate_mandate_by_days` | boolean | false | Считать дату производства по дням |
| `subacc_products_archived` | boolean | false | Продукция субаккаунта в архиве |
| `series_lease_block_size` | number | 0 | Размер пачки аренды ряда счётчика генератора |
| `export_data_path` | string | пусто | Каталог экспорта. Не пишется в slave |
| `use_vsd_import` | boolean | false | Импорт ВСД. Не пишется в slave |
| `vsd_import_path` | string | пусто | Каталог импорта ВСД. Не пишется в slave |
| `store_pdf_on_task_finish` | boolean | false | Сохранять PDF при завершении задания. Не пишется в slave |
| `disable_statistics` | boolean | false | Выключить сбор статистики. Пишется отдельным сохранением, не в общем пакете формы |
| `disable_statistics_export` | boolean | false | Выключить экспорт статистики. То же |

Ключ `line_printed_dm_use` в этот пакет не входит. Его карта `{ id линии: bool }` живёт отдельно и меняется при сохранении линии.

### Шаблон номера партии

Строка с плейсхолдерами `{имя}`. Разрешены только:

| Плейсхолдер | Поле |
| --- | --- |
| `{mandate}` | Дата производства |
| `{lifetime}` | Срок годности |
| `{serial}` | Серия |
| `{shift}` | Смена |
| `{gtin}` | GTIN |

Любой другой `{…}` — ошибка «Указано некорректное поле в формате шаблона» до отправки. Текст вне скобок допускается.

## Очистка кодов по расписанию

Четыре ключа `marking_options`, не входящие в `settings_bundle`. Читаются по одному и собираются в одну настройку.

| Ключ | Поле | По умолчанию | Границы |
| --- | --- | --- | --- |
| `code_cleanup_enabled` | включено | false | bool |
| `code_cleanup_days` | хранить, дни | **180** | 1…3650 |
| `code_cleanup_start_time` | время старта | **03:00** | `HH:MM` |
| `code_cleanup_interval_hours` | минимальный интервал, часы | **24** | 1…168 |

Пустое или отсутствующее значение (404) заменяется умолчанием и зажимается в границы. Запись — тем же `POST /api/v2/marking_options/batch`.

## Slave

Читать: `GET /api/v2/server_settings/slave`.

| Поле | Тип | По умолчанию | Смысл |
| --- | --- | --- | --- |
| `slave_mode` | boolean | false | Сервер в режиме slave. Пока `true`, не сохранять `export_data_path`, `use_vsd_import`, `vsd_import_path`, `store_pdf_on_task_finish` |
| `master_host` | string | пусто | Адрес master, например `192.168.1.100:8080`. Панель показывает и не редактирует |
| `slave_lines` | string | пусто | Сериализованное соответствие id линий. Панель не разбирает и не редактирует |

В примерах спецификации иногда лежит объект `slave_line_mapping` (`{ "1": 10 }`). Схема, по которой ходит панель, — строка `slave_lines`. Читать `slave_mode`. Не подменять его объектом из примера.

`PUT /api/v2/server_settings/slave` и `POST /api/v2/lines/slave_import` не вызывать.

Если позже появится запись, тело PUT — те же три поля, ответ `{ "updated", "configuration" }`. Импорт линии — отдельный upsert по `slaveid`:

```json
{
  "slaveid": 1001,
  "name": "Slave Line A",
  "is_manual": false,
  "external_line": true,
  "one_s_code": "1C-01"
}
```

Ответ: `lineid` плюс те же поля (`one_s_code` может быть пустой строкой). 409 с текстом «Линия с таким наименованием уже существует» — строку не менять. В этой панели этого вызова нет.

## FTP

Конфигурация файла `ftp_cfg.ini`, не `marking_options`.

`GET /api/v2/service_config/ftp/`
`PUT /api/v2/service_config/ftp/` — целиком, не частично.

| Поле | По умолчанию | Смысл |
| --- | --- | --- |
| `enabled` | false | Обмен включён |
| `processed_file` | `processed.txt` | Имя файла-маркера уже обработанного импорта |
| `connection.host` | пусто | Хост |
| `connection.port` | **21** | Порт |
| `connection.username` | пусто | Логин |
| `connection.password` | пусто | Пароль |
| `connection.home_dir` | пусто | Домашний каталог |
| `connection.import_dir` | пусто | Каталог импорта |
| `connection.export_dir` | пусто | Каталог экспорта |

## Watchdog

`GET /api/v2/service_config/watchdog/`
`PUT /api/v2/service_config/watchdog/`

| Поле | По умолчанию | Смысл |
| --- | --- | --- |
| `enabled` | false | Сторож включён |
| `port` | **9052** | Порт |

## Telegram-бот

`GET /api/v2/tele_bot_setting/`

Ответ бывает пустым объектом, массивом в `response` или одной записью. Активная запись — объект с числовым `bot_setting_id`, либо первый элемент `response`.

| Поле | Смысл |
| --- | --- |
| `bot_setting_id` | Id. Нет записи — создаём |
| `api_token` | Токен бота |
| `is_activ` | Бот активен. По умолчанию в контракте true. Имя поля с опечаткой `activ` |

Нет id: `POST /api/v2/tele_bot_setting/`, тело `{ "api_token", "is_activ" }`.
Есть id: `PATCH /api/v2/tele_bot_setting/{bot_setting_id}` с тем же телом.

Подписчики `/api/v2/tele_bot_users/` панелью не ведутся.

## Заводские номера

Справочник строк, которые можно назначить продукту (`factory_number_id`) и передать в пробную генерацию кода.

| Поле | Смысл |
| --- | --- |
| `id` | Идентификатор |
| `factory_number` | Номер, строка |
| `is_default` | Номер по умолчанию для новых заданий. По умолчанию false |

| Действие | Метод |
| --- | --- |
| Список | `GET /api/v2/factory_numbers/`. Поле поиска по `factory_number` |
| Создать | `POST /api/v2/factory_numbers/`, `{ "factory_number", "is_default" }` |
| Изменить | `PATCH /api/v2/factory_numbers/{id}`, поля необязательны |
| Удалить | `DELETE /api/v2/factory_numbers/`, `{ "id_factory_numbers": [id] }` |

Lookup `GET /api/v2/factory_numbers/lookup` панель не использует.
