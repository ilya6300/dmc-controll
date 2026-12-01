# Продукция

Карточка товара, по которой линия и «Честный знак» понимают, что выпускается. Ключ — GTIN, 14 цифр, не числовой id.

Панель читает список `GET /api/v2/products/list` и карточку `GET /api/v2/products/{gtin}`. Выбор в других модулях — `GET /api/v2/products/lookup`. У списка и у выбора есть поле поиска по `name`.

Фильтры списка:

| Параметр | Смысл |
| --- | --- |
| `archived` | `true` / `false` / не передан |
| `product_groups` | повторяемый параметр, коды товарных групп |

`GET /api/v2/products/front` и `GET /api/v2/products/{gtin}/effective` панель не использует.

Состав набора (`GET /api/v2/set_contents/{gtin}`) читается отдельно и в сохранение карточки не входит.

## Порядок сохранения

Остановка на первой ошибке. У создания, если упал шаг после POST, GTIN уже существует — это нужно сообщить, а не создавать карточку второй раз.

1. `POST /api/v2/products/` или `PATCH /api/v2/products/{gtin}` — скалярные поля. `controller_params` в этот запрос не входят.
2. Фасовки: удаление, затем создание и изменение.
3. `PATCH /api/v2/products/{gtin}` только с `controller_params` и границами веса / `measure_unit`.
4. Сертификаты.
5. Лицензии на производство.
6. Артикулы.

Архивация без открытия карточки: `PATCH` с `{ "archived": true/false }`.

## Скалярные поля

| Поле | Тип | По умолчанию | Правило |
| --- | --- | --- | --- |
| `gtin` | string | обязательно при создании | Ровно 14 цифр и первая — `0` (`^0\d{13}$`). После создания не меняется |
| `name` | string | | Наименование |
| `short_name` | string \| null | | Описание товара |
| `type` | string | `UNIT` | `UNIT` единица, `BUNDLE` набор (тогда есть состав), `SET`, `GROUP` |
| `pg` | string \| null | | Товарная группа ЧЗ. От неё зависит, какие поля имеют смысл |
| `pg_ez` | string \| null | | Товарная группа EZ |
| `tnved` | string \| null | | Код ТН ВЭД |
| `lifetime` | number \| null | 0 | Срок годности, число |
| `lifetime_unit` | string \| null | `DAYS` | `DAYS`, `MONTHS`, `YEARS` |
| `assortment_number` | string \| null | | Артикул, только цифры. Обязателен в группах `ncp`, `tobacco`, `otp` |
| `additional_text` | string \| null | | Текст на этикетке. В тех же группах обязателен |
| `barcode` | string \| null | | EAN. Если пусто и GTIN — 14 цифр с ведущим нулём, записывается GTIN без первого символа |
| `measure_unit` | `U` \| `W` \| `V` | `U` | Штуки / вес / объём |
| `package_weight` | number | 0 | Вес упаковки, граммы |
| `variable_weight` | boolean \| null | false | Для `W`: в код пишется показание весов, номинал карточки не используется |
| `weight_min_g`, `weight_max_g` | number \| null | | Границы в **граммах**, только при `measure_unit = W`. Оператор вводит килограммы (× 1000). 0 и пусто → `null`, иначе округление до целого. Если обе границы больше 0 и минимум больше максимума — отказ. Для `U` и `V` всегда `null` |
| `beer_volume_ml` | number \| null | 0 | Объём в **миллилитрах**. Для `beer` и `nabeer` значение 0 или пусто — ошибка. Оператор вводит литры: в запись кладётся введённое число × 1000, шаг 250 мл |
| `mrp` | number \| null | 0 | Одно поле, два смысла. Табак: обязательное, в записи **копейки**, оператор вводит рубли (× 100). Пиво и химия: процент спирта, в записи процент × 10 (4,5% → 45), шаг отображения 0,1 |
| `is_imported` | boolean \| null | false | Импорт |
| `vet_control` | boolean \| null | false | Подконтрольность ВЕТИС |
| `contract_commissioning` | boolean \| null | false | Контрактное производство |
| `owner_inn` | string \| null | | ИНН владельца, 10–12 цифр. Если контракт выключен — оба ИНН пишутся `null`. Если включен, заполнен ровно один из двух. Смена роли переносит уже введённый ИНН и очищает второе поле. Если заполнен только `producer_inn`, роль — производитель, иначе владелец |
| `producer_inn` | string \| null | | ИНН производителя. Те же правила, что у `owner_inn` |
| `crpt_inn` | string \| null | | ИНН участника оборота, организация из модуля интеграций |
| `crpt_template_idx` | number \| null | 0 | Формат КМ: `0` стандартный (длинный), `1` укороченный |
| `template_id` | number \| null | | Шаблон этикетки |
| `plain_template_id` | number \| null | | Упрощённый шаблон |
| `factory_number_id` | number \| null | | Заводской номер из справочника параметров |
| `autoorder_amount` | number \| null | 0 | Сколько кодов автозаказывать. `0` — глобальное значение, `-1` — не заказывать, `> 0` — своё число. При создании, если поле не передано, сервер сам читает настройку «автозаказ для новой продукции» |
| `auto_send_apply` | boolean | false | Автоотправка нанесения |
| `auto_send_introduce` | boolean | false | Автоотправка ввода в оборот |
| `auto_send_aggregate` | boolean | false | Автоотправка агрегации |
| `auto_export_to_1c` | boolean | false | Автоэкспорт в 1С |
| `auto_skip_serialization` | boolean | false | Пропуск сериализации |
| `use_data_export` | boolean \| null | false | Экспорт данных |
| `archived` | boolean \| null | false | В архиве. Удаления карточки нет |
| `variable_char_type` | enum \| null | | Только группа `radio`: `QUANTITY`, `WEIGHT`, `LENGTH`, `VOLUME` |
| `variable_char_min`, `variable_char_max` | number \| null | | Границы характеристики. Максимум не ниже минимума плюс шаг |
| `controller_params` | массив | | См. [kontrollery.md](./kontrollery.md). В первый POST/PATCH не входит |

Подпись поля объёма зависит от `measure_unit`: вес — «вес продукции», объём — «объём продукции», штуки — «объём/вес».

### Товарная группа и какие поля живые

Справочник групп: `GET /info`, поле `supported_product_groups`. Элемент: `id`, `name`, `description`. Код группы в карточке — строка `pg` (`milk`, `water`, `beer`, …). `NaN` значит «не маркируется».

| Условие по `pg` | Что меняется |
| --- | --- |
| `milk`, `seafood`, `conserve`, `petfood`, `sweets`, `meat`, `frozen` | ВЕТИС обязателен (`vsd_required`) |
| `bio` | ВЕТИС показывается, подпись «Сырьё подконтрольно ВЕТИС», не обязателен так же, как молоко |
| `beer`, `nabeer` | объём обязателен |
| `tobacco` | МРЦ как цена |
| `beer`, `chemistry` | поле МРЦ подписано как процент спирта |
| `ncp`, `tobacco`, `otp` | артикул и дополнительный текст обязательны |
| `water` | у сертификата есть номер скважины `well_number` |
| `radio` | переменная характеристика |
| список из ~30 групп (антисептик, морепродукты, масло, корма, консервация, химия, игрушки, бакалея, стройка, автожидкости, радио, оптика, автозапчасти, кабель, нагреватели, сладости, пиротехника, полимеры, `bio`, мясо, заморозка, товары для дома, `NaN`, …) | виден формат КМ `crpt_template_idx` |
| `pg` пустой или `NaN` | автозаказ по карточке не задаётся |
| `type = BUNDLE` | есть состав набора |

Полный перечень групп с форматом КМ: `NaN`, `antiseptic`, `seafood`, `vegetableoil`, `petfood`, `conserve`, `chemistry`, `toys`, `grocery`, `construction`, `autofluids`, `radio`, `opticfiber`, `carparts`, `cableraw`, `heater`, `sweets`, `fire`, `bio`, `meat`, `frozen`, `homeware`, `pyrotechnics`, `polymer`.

Смена `pg` перезаписывает `vet_control`: для групп с обязательным ВЕТИС ставится `true`, для остальных, где переключатель не показывается, — `false`.

`short_name` в карточке — описание товара, не краткое имя на этикетке. `additional_text` для `ncp`, `tobacco`, `otp` обязателен.

Новая карточка: `pg` и `pg_ez` = `NaN`, срок 0 дней, тип `UNIT`, единица `U`.

Границы характеристики, если тип задан:

| Тип | Минимум | Максимум | Знаков после запятой |
| --- | --- | --- | --- |
| `QUANTITY` | 1 | 99 999 999 | 0 |
| `WEIGHT`, `LENGTH`, `VOLUME` | 0.00001 | 999.999 | 5 |

## Фасовка (агрегат продукта)

Уровень упаковки: пачка, короб, паллета. Уровень 0 в контракте — сами коды маркировки.

Чтение: `GET /api/v2/product_aggregates/?filter_gtin={gtin}`. У списка фасовок есть поле поиска по `name`.
Создание: `POST /api/v2/product_aggregates/`.
Изменение: `PATCH /api/v2/product_aggregates/{id}`.
Архивация: `DELETE /api/v2/product_aggregates/`, тело `DeleteProductAggregatesSchema` со списком id. Это мягкий архив, не физическое удаление. Поле `archived` в POST не передаётся.

Поля, которые панель пишет:

| Поле | Тип | По умолчанию | Смысл |
| --- | --- | --- | --- |
| `gtin` | string | GTIN карточки | Проставляется при записи |
| `level` | number | | Номер уровня |
| `name` | string | | Полное имя |
| `short_name` | string | | Краткое |
| `size` | number | | Сколько дочерних единиц входит |
| `aggr_gtin` | string \| null | | GTIN агрегата для уровня > 0 |
| `template_id` | number \| null | | Шаблон этикетки |
| `plain_template_id` | number \| null | | Упрощённый шаблон |
| `code_generator_template_id` | number \| null | | Пользовательский генератор кодов |
| `print_only` | boolean | false | Печать без сериализации. Становится `true`, как только выбран упрощённый шаблон. Если флаг уже `true`, а упрощённый шаблон пуст — отказ |
| `rows` | number | 1 | Строк на этикетке |
| `width_mm` | number | 0 | Ширина этикетки, мм |

Контракт фасовки ещё содержит `assortment_number`, `crpt_inn`, `package_weight`, `generator_type`, `archived`. Сборка тела из панели их не кладёт (кроме того, что сервер вернул и поля нет в маппере — тогда они не уйдут). `generator_type` на фасовке и `generator_type` на уровне линии — разные места.

Новая фасовка не имеет `id`, пока не прошёл POST. Параметры контроллера ссылаются на этот `id` и поэтому пишутся следующим шагом.

## Сертификат

Список продукта: `GET /api/v2/prod_certs/{gtin}`. У списка есть поле поиска по `cert_number`. Создание `POST /api/v2/prod_certs/`, изменение `PATCH /api/v2/prod_certs/{id}`, удаление `DELETE` списком `id_certificates`.

| Поле | Смысл |
| --- | --- |
| `cert_id` | Id строки, только у уже сохранённой |
| `gtin` | Продукт. В тело создания не дублируется, если путь уже несёт GTIN |
| `cert_type` | `CONFORMITY_CERTIFICATE` сертификат соответствия, `CONFORMITY_DECLARATION` декларация, `STATE_REGISTRATION_CERTIFICATE` свидетельство о гос. регистрации |
| `cert_number` | Номер |
| `cert_date` | Дата `YYYY-MM-DD` |
| `priority` | 0 или 1, по умолчанию 0. Какой сертификат выбирать первым |
| `well_number` | Номер скважины. Имеет смысл для группы `water` |

## Лицензия на производство

Не путать с лицензией клиента DMC. Это разрешительный документ на выпуск продукта.

Список продукта: `GET /api/v2/prod_lic/{gtin}`. У списка есть поле поиска по `lic_number`. Создание `POST /api/v2/prod_lic/`, изменение `PATCH /api/v2/prod_lic/{id}`, удаление списком id. Ключ строки — `lic_id`.

| Поле | Смысл |
| --- | --- |
| `lic_number` | Номер |
| `lic_date` | Дата `YYYY-MM-DD` |
| `gtin` | Продукт |

Удаление — списком id лицензий.

## Артикул

Вариант одного GTIN: свой код и имя плюс необязательные перекрытия полей карточки.

`GET/POST /api/v2/products/{gtin}/articles`. У списка артикулов есть поле поиска по `name`.
`PATCH/DELETE /api/v2/product_articles/{id}`

Удаление по одному id, не пакетом.

| Поле | Кто пишет | Смысл |
| --- | --- | --- |
| `id` | сервер | |
| `gtin` | сервер | Базовый продукт |
| `code` | оператор | Код артикула, уникален в рамках GTIN |
| `name` | оператор | Имя |
| `overrides` | оператор | Объект перекрытий, см. ниже. Можно не передавать |
| `archived` | сервер | В теле создания нет |
| `created_at`, `updated_at` | сервер | |

В запись уходят только `code`, `name` и `overrides`. Переключатель статуса (`active`) в это тело не входит: ни в `archived`, ни отдельным полем. Не добавлять его при новой сборке.

Каждое перекрытие включается отдельно. В `overrides` класть только поля с включённым переключателем. Выключенное поле не отправлять, даже если в нём остался текст.

`factory_number_id` — id из справочника заводских номеров (`GET /api/v2/factory_numbers/`). Это не организация «Честного знака» и не ИНН.

Поля перекрытий: `name`, `short_name`, `assortment_number`, `additional_text`, `barcode`, `owner_inn`, `producer_inn`, `mrp`, `lifetime`, `autoorder_amount`, `beer_volume_ml`, `package_weight`, `template_id`, `plain_template_id`, `factory_number_id`, `vet_control`, `is_imported`, `auto_send_apply`, `use_data_export`, `auto_send_aggregate`, `auto_send_introduce`, `contract_commissioning`, `auto_skip_serialization`.

Контракт `ProductArticleOverridesSchema` шире и ещё знает `crpt_template_idx`, `lifetime_unit`, `measure_unit`, `variable_weight`. Панель их в перекрытиях не показывает.

`autoorder_amount` здесь — штуки, без особых значений `-1` / `0`, в отличие от карточки продукта. `beer_volume_ml` в перекрытии вводится как миллилитры, без перевода из литров.

Задание может указать `product_article_id`; пустое значение значит базовый GTIN без варианта.

## Состав набора

`SetContentSchema`: `gtin` компонента, `amount`, `name`. Чтение `GET /api/v2/set_contents/{gtin}`. У списка состава есть поле поиска по `name`. Панель состав в цепочку сохранения карточки не записывает. Поле `type = BUNDLE` только включает блок состава в карточке.

## Что не сохраняется вместе с карточкой

- документы ЧЗ и остатки кодов;
- задания по этому GTIN;
- избранность на линии (это список линии, не поле продукта).
