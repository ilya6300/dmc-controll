# Задания

Реализовать только чтение: `GET /api/v2/tasks/list?view=card`. Создание, смена статуса, импорт кодов, завершение печати, брак, отчёты и история не делать, даже если путь сервера известен.

У списка есть поле поиска по имени продукта. Фильтры ниже сервер принимает. В этой версии панели их не спрашивать и не слать: уходит `view=card` и поиск.

## Фильтр списка

Все параметры необязательны. Массивы передаются повтором ключа (`lines=1&lines=2`).

| Параметр | Тип | Смысл |
| --- | --- | --- |
| `view` | string | Панель всегда шлёт `card` |
| `filter_type` | `date` \| `mandate` | По какой дате резать интервал: дата задания или дата производства |
| `start`, `end` | дата | Границы интервала |
| `gtin` | string | Продукт |
| `lines` | number[] | Линии |
| `statuses` | number[] | Коды статуса |
| `tasks` | number[] | Конкретные номера заданий |
| `origin_tasks` | number[] | Исходные задания |

Ответ — массив карточек в `response`.

## Карточка

Поле `status` — целое. Справочника имён статусов ни в панели, ни в её контракте нет. Показывать число. Не выдумывать подписи вроде «печать» или «готово».

Отдельно у краевого узла есть коды `6`, `7`, `8`, `98` (`EdgeTaskStatus`). Это не список статусов карточки задания и в панели не используется.

| Поле | Тип | Смысл |
| --- | --- | --- |
| `taskid` | number | Номер задания |
| `status` | number | Код статуса |
| `revision` | number \| null | Ревизия |
| `amount` | number | План, единиц |
| `taskdate` | string | Дата задания |
| `mandate` | string | Дата производства |
| `expiration_date` | string \| null | Срок годности |
| `msg` | string | Сообщение |
| `error_state` | boolean | Задание в ошибке |
| `origin_taskid` | number \| null | Исходное задание |
| `parent_task_id` | number \| null | Родитель, если задание дочернее |
| `use_printed_dm` | boolean | Брать уже напечатанные коды |
| `include_printed_dm` | boolean | Включать напечатанные коды в выдачу |
| `print_plain_template` | boolean | Печатать упрощённый шаблон |
| `stock_number` | string | Партия |
| `boiler_number` | string | Номер котла |
| `shift_number` | number | Смена |
| `personal` | boolean | Персональное задание |
| `dt_number` | string | Номер декларации |
| `dt_date` | string \| null | Дата декларации |
| `payment_on_emission` | boolean | Оплата при эмиссии |
| `last_updated` | string | Последнее изменение |
| `marking_system` | string | Система маркировки: CZ, EZ, UT, MANUAL (ручная загрузка) и др. |
| `send_codes_up_to_number` | number | Лимит отправки кодов |
| `use_fixed_mandate` | boolean | Дата производства фиксирована. Если false и в параметрах включено переключение даты, дату можно группировать по сканированию |
| `mandate_from_scandate` | boolean | Брать дату производства из даты сканирования |
| `task_type` | string | Тип задания. В контракте по умолчанию `DEFAULT` |
| `crpt_mod` | string | Модификатор ЧЗ |
| `vsd` | string | Номер ветеринарного документа |
| `line` | объект | Линия, ниже |
| `product` | объект | Продукт, ниже |
| `count` | объект | Счётчики единицы |
| `aggregates` | карта | Счётчики по уровням агрегации, значение — тот же объект, что `count` |
| `dimensions` | карта | Фасовки задания без тела шаблона |

### Линия на карточке

| Поле | Смысл |
| --- | --- |
| `id` | Линия |
| `name` | Имя |
| `line_type` | `DEFAULT` / `DOYPACK` / `PRINTNOVERIFY` |
| `is_manual` | Ручная |
| `is_scaled` | Весовая. Имя поля здесь `is_scaled`, у самой линии — `is_scale` |

### Продукт на карточке

Без шаблонов печати и без вложенных списков.

`gtin`, `name`, `pg`, `type`, `crpt_inn`, `lifetime`, `lifetime_unit`, `mrp`, `is_imported`, `measure_unit`, `beer_volume_ml`, `auto_send_introduce`, `auto_send_apply`, `vet_control`, `owner_inn`, `contract_commissioning`.

Смысл полей — в [produkciya.md](./produkciya.md).

### Счётчики (`count` и значения `aggregates`)

Поля числовые. В карточке нет `taskid` (он и так у задания).

| Поле | Смысл |
| --- | --- |
| `printed` | Напечатано |
| `verified` | Верифицировано |
| `verified_in_measure_units` | Верифицировано в единицах измерения продукта |
| `applied` | Нанесено |
| `introduced` | Введено в оборот |
| `reserved` | Зарезервировано |
| `defects` | Брак |
| `scanner_verified` | Верифицировано сканером |
| `scanner_defects` | Брак сканера |
| `printed_for_apply` | Напечатано под последующее нанесение |
| `exported` | Экспортировано |
| `min_emission_date` | Самая ранняя эмиссия среди кодов |

### Фасовка задания (`dimensions`)

| Поле | Смысл |
| --- | --- |
| `id` | Фасовка |
| `size` | Вместимость |
| `name` | Имя |
| `gtin` | GTIN |

Ключ карты — идентификатор уровня строкой.

## Полная запись задания, которую панель не редактирует

`GET /api/v2/tasks/{taskid}` (`GetTasksSchema`) шире карточки. Поля, которых нет в карточке или которые названы иначе: `product` там — GTIN строкой, `line` — число, `date` вместо `taskdate`, `message` вместо `msg`, плюс `variable_char_value`, `product_article_id`, `extra_data`, `ez_shipping_data`, `search_vector`.

Имеет смысл при переписывании не смешивать карточку списка и полную запись.

Операции сервера вне панели, если список когда-нибудь станет рабочим местом:

| Действие | Метод |
| --- | --- |
| Создать / изменить | `POST /api/v2/tasks/`, `PATCH /api/v2/tasks/{taskid}` |
| Счётчики | `GET /api/v2/tasks/{taskid}/counters`, `GET /api/v2/task_count_data/{taskid}` |
| Счётчики агрегации | `GET /api/v2/task_aggr_count_data/{taskid}` |
| Завершить печать | `POST /api/v2/tasks/{taskid}/complete_printing`, тело `{ "force": true }` — сервер пропускает проверки недопечати |
| Брак | `POST /api/v2/tasks/{taskid}/defects` |
| Импорт кодов | `POST /api/v2/tasks/{taskid}/import_codes` |
| Следующий код агрегата | `POST /api/v2/tasks/{taskid}/aggregate_codes/next` |
| История | `GET /api/v2/tasks_history/{task_id}` |
| Отчёт | `GET /api/v2/tasks/report/manager` |

Панель сейчас не должна их вызывать: модуля действия над заданием нет.
