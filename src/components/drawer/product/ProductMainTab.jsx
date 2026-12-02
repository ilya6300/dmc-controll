import React from "react";
import { observer } from "mobx-react-lite";
import { Input, RadioBtn, Toggle } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import {
  ASSORTMENT_REQUIRED_GROUPS,
  LIFETIME_UNITS,
  MEASURE_UNITS,
  MRP_ALCOHOL_GROUPS,
  MRP_PRICE_GROUP,
  PRODUCT_TYPES,
  RADIO_GROUP,
  VARIABLE_CHAR_MAP,
  VARIABLE_CHAR_TYPES,
  VET_BIO_GROUP,
  VOLUME_REQUIRED_GROUPS,
} from "../../../constants/products";
import {
  getMeasureVolumeLabel,
  isAutoorderAllowed,
  isCrptTemplateVisible,
  isVetVisibleGroup,
  isVsdRequiredGroup,
} from "../../../utils/productValidation";

export const ProductMainTab = observer(() => {
  const store = productsStore;
  const {
    form,
    formErrors,
    drawerMode,
    productGroups,
    crptOrganizations,
    printTemplates,
    factoryNumbers,
  } = store;

  const isCreate = drawerMode === "create";
  const pg = form.pg || "NaN";
  const vsdRequired = isVsdRequiredGroup(pg);
  const vetVisible = isVetVisibleGroup(pg);
  const crptTemplateVisible = isCrptTemplateVisible(pg);
  const autoorderVisible = isAutoorderAllowed(pg);
  const isAssortmentRequired = ASSORTMENT_REQUIRED_GROUPS.includes(pg);
  const isVolumeRequired = VOLUME_REQUIRED_GROUPS.includes(pg);
  const isTobacco = pg === MRP_PRICE_GROUP;
  const isAlcohol = MRP_ALCOHOL_GROUPS.includes(pg);
  const isRadio = pg === RADIO_GROUP;
  const charSpec = form.variable_char_type
    ? VARIABLE_CHAR_MAP[form.variable_char_type]
    : null;

  const activeContractInn =
    form.contract_role === "producer" ? form.producer_inn : form.owner_inn;

  const hasCurrentCrptInn =
    !form.crpt_inn ||
    crptOrganizations.some((org) => String(org.inn) === String(form.crpt_inn));
  const hasCurrentTemplate =
    !form.template_id ||
    printTemplates.some((t) => Number(t.id) === Number(form.template_id));
  const hasCurrentPlainTemplate =
    !form.plain_template_id ||
    printTemplates.some((t) => Number(t.id) === Number(form.plain_template_id));
  const hasCurrentFactory =
    !form.factory_number_id ||
    factoryNumbers.some((f) => Number(f.id) === Number(form.factory_number_id));

  return (
    <div className="products-section">
      <div className="products-section-title">Основные сведения</div>

      <div className="equipment-grid-2">
        <Input
          label="GTIN (14 цифр, первый 0)"
          value={form.gtin ?? ""}
          disabled={!isCreate}
          onChange={(e) => store.setFormField("gtin", e.target.value)}
          error={Boolean(formErrors.gtin)}
          msg={formErrors.gtin}
          placeholder="04601234567890"
        />
        <Input
          label="Наименование"
          value={form.name ?? ""}
          onChange={(e) => store.setFormField("name", e.target.value)}
          error={Boolean(formErrors.name)}
          msg={formErrors.name}
          placeholder="Введите наименование"
        />
      </div>

      <Input
        label="Описание товара (short_name)"
        value={form.short_name ?? ""}
        onChange={(e) => store.setFormField("short_name", e.target.value)}
        placeholder="Описание товара"
      />

      <div className="equipment-grid-2">
        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-type">
            Тип продукции
          </label>
          <select
            id="prod-type"
            className="equipment-select"
            value={form.type || "UNIT"}
            onChange={(e) => store.setFormField("type", e.target.value)}
          >
            {PRODUCT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-pg">
            Товарная группа ЧЗ (pg)
          </label>
          <select
            id="prod-pg"
            className="equipment-select"
            value={pg}
            onChange={(e) => store.setFormField("pg", e.target.value)}
          >
            {productGroups.length === 0 ? (
              <option value="NaN">NaN — Не маркируется</option>
            ) : (
              productGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name ? `${g.name} (${g.id})` : g.id}
                </option>
              ))
            )}
            {pg !== "NaN" &&
              !productGroups.some((g) => g.id === pg) && (
                <option value={pg}>{pg}</option>
              )}
          </select>
        </div>

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-pg-ez">
            Товарная группа EZ (pg_ez)
          </label>
          <select
            id="prod-pg-ez"
            className="equipment-select"
            value={form.pg_ez || "NaN"}
            onChange={(e) => store.setFormField("pg_ez", e.target.value)}
          >
            {productGroups.length === 0 ? (
              <option value="NaN">NaN — Не маркируется</option>
            ) : (
              productGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name ? `${g.name} (${g.id})` : g.id}
                </option>
              ))
            )}
            {form.pg_ez &&
              form.pg_ez !== "NaN" &&
              !productGroups.some((g) => g.id === form.pg_ez) && (
                <option value={form.pg_ez}>{form.pg_ez}</option>
              )}
          </select>
        </div>

        <Input
          label="Код ТН ВЭД"
          value={form.tnved ?? ""}
          onChange={(e) => store.setFormField("tnved", e.target.value)}
          placeholder="Например, 0401201100"
        />
      </div>

      <div className="equipment-grid-2">
        <Input
          type="number"
          min={0}
          label="Срок годности"
          value={form.lifetime ?? 0}
          onChange={(e) => store.setFormField("lifetime", e.target.value)}
          error={Boolean(formErrors.lifetime)}
          msg={formErrors.lifetime}
        />
        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-lifetime-unit">
            Единица срока годности
          </label>
          <select
            id="prod-lifetime-unit"
            className="equipment-select"
            value={form.lifetime_unit || "DAYS"}
            onChange={(e) => store.setFormField("lifetime_unit", e.target.value)}
          >
            {LIFETIME_UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <Input
          label={
            isAssortmentRequired
              ? "Артикул (только цифры) *"
              : "Артикул (только цифры)"
          }
          value={form.assortment_number ?? ""}
          onChange={(e) => store.setFormField("assortment_number", e.target.value)}
          error={Boolean(formErrors.assortment_number)}
          msg={formErrors.assortment_number}
          placeholder="Только цифры"
        />
        <Input
          label="EAN (если пусто — GTIN без ведущего 0)"
          value={form.barcode ?? ""}
          onChange={(e) => store.setFormField("barcode", e.target.value)}
          placeholder="Штрихкод"
        />
      </div>

      <Input
        label={
          isAssortmentRequired
            ? "Текст на этикетке (additional_text) *"
            : "Текст на этикетке (additional_text)"
        }
        value={form.additional_text ?? ""}
        onChange={(e) => store.setFormField("additional_text", e.target.value)}
        error={Boolean(formErrors.additional_text)}
        msg={formErrors.additional_text}
      />

      <div className="products-section-title">Измерение, вес и характеристики</div>

      <div className="equipment-grid-2">
        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-measure-unit">
            Единица измерения (measure_unit)
          </label>
          <select
            id="prod-measure-unit"
            className="equipment-select"
            value={form.measure_unit || "U"}
            onChange={(e) => store.setFormField("measure_unit", e.target.value)}
          >
            {MEASURE_UNITS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <Input
          type="number"
          min={0}
          label="Вес упаковки, г"
          value={form.package_weight ?? 0}
          onChange={(e) => store.setFormField("package_weight", e.target.value)}
          error={Boolean(formErrors.package_weight)}
          msg={formErrors.package_weight}
        />

        <Input
          label={`${getMeasureVolumeLabel(form.measure_unit)}${isVolumeRequired ? " *" : ""} (литры, шаг 0.25)`}
          value={form.volume_liters ?? ""}
          onChange={(e) => store.setFormField("volume_liters", e.target.value)}
          error={Boolean(formErrors.volume_liters)}
          msg={formErrors.volume_liters}
          placeholder="0"
        />

        {(isTobacco || isAlcohol) && (
          <Input
            label={isTobacco ? "МРЦ, руб. *" : "Процент спирта, %"}
            value={form.mrp_display ?? ""}
            onChange={(e) => store.setFormField("mrp_display", e.target.value)}
            error={Boolean(formErrors.mrp_display)}
            msg={formErrors.mrp_display}
            placeholder={isTobacco ? "Например, 195" : "Например, 4.5"}
          />
        )}
      </div>

      {form.measure_unit === "W" && (
        <div className="products-subcard">
          <Toggle
            label="Переменный вес (в код пишется показание весов)"
            active={Boolean(form.variable_weight)}
            onChange={(val) => store.setFormField("variable_weight", val)}
          />
          <div className="equipment-grid-2">
            <Input
              label="Минимальный вес, кг (0/пусто → null)"
              value={form.weight_min_kg ?? ""}
              onChange={(e) => store.setFormField("weight_min_kg", e.target.value)}
              error={Boolean(formErrors.weight_min_kg)}
              msg={formErrors.weight_min_kg}
              placeholder="0"
            />
            <Input
              label="Максимальный вес, кг (0/пусто → null)"
              value={form.weight_max_kg ?? ""}
              onChange={(e) => store.setFormField("weight_max_kg", e.target.value)}
              error={Boolean(formErrors.weight_max_kg)}
              msg={formErrors.weight_max_kg}
              placeholder="0"
            />
          </div>
        </div>
      )}

      {isRadio && (
        <div className="products-subcard">
          <div className="equipment-field-group">
            <label className="equipment-field-label" htmlFor="prod-var-char">
              Переменная характеристика (radio)
            </label>
            <select
              id="prod-var-char"
              className="equipment-select"
              value={form.variable_char_type || ""}
              onChange={(e) =>
                store.setFormField("variable_char_type", e.target.value)
              }
            >
              <option value="">Не выбрана</option>
              {VARIABLE_CHAR_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          {charSpec && (
            <div className="equipment-grid-2">
              <Input
                label={`Минимум (${charSpec.min}…${charSpec.max})`}
                value={form.variable_char_min ?? ""}
                onChange={(e) =>
                  store.setFormField("variable_char_min", e.target.value)
                }
                error={Boolean(formErrors.variable_char_min)}
                msg={formErrors.variable_char_min}
              />
              <Input
                label={`Максимум (не ниже мин + ${charSpec.step})`}
                value={form.variable_char_max ?? ""}
                onChange={(e) =>
                  store.setFormField("variable_char_max", e.target.value)
                }
                error={Boolean(formErrors.variable_char_max)}
                msg={formErrors.variable_char_max}
              />
            </div>
          )}
        </div>
      )}

      <div className="products-section-title">Маркировка, контрагент и шаблоны</div>

      <div className="equipment-grid-2">
        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-crpt-inn">
            Организация ЧЗ (crpt_inn)
          </label>
          <select
            id="prod-crpt-inn"
            className="equipment-select"
            value={form.crpt_inn ?? ""}
            onChange={(e) => store.setFormField("crpt_inn", e.target.value)}
          >
            <option value="">Не выбрана</option>
            {!hasCurrentCrptInn && (
              <option value={form.crpt_inn}>{form.crpt_inn}</option>
            )}
            {crptOrganizations.map((org) => (
              <option key={org.inn} value={org.inn}>
                {org.name ? `${org.name} (${org.inn})` : org.inn}
              </option>
            ))}
          </select>
        </div>

        {crptTemplateVisible && (
          <div className="equipment-field-group">
            <label className="equipment-field-label" htmlFor="prod-crpt-tpl">
              Формат КМ (crpt_template_idx)
            </label>
            <select
              id="prod-crpt-tpl"
              className="equipment-select"
              value={Number(form.crpt_template_idx ?? 0)}
              onChange={(e) =>
                store.setFormField("crpt_template_idx", Number(e.target.value))
              }
            >
              <option value={0}>0 — Стандартный (длинный)</option>
              <option value={1}>1 — Укороченный</option>
            </select>
          </div>
        )}

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-tpl-id">
            Шаблон этикетки
          </label>
          <select
            id="prod-tpl-id"
            className="equipment-select"
            value={form.template_id ?? ""}
            onChange={(e) =>
              store.setFormField(
                "template_id",
                e.target.value ? Number(e.target.value) : null,
              )
            }
          >
            <option value="">Не выбран</option>
            {!hasCurrentTemplate && (
              <option value={form.template_id}>#{form.template_id}</option>
            )}
            {printTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-plain-tpl-id">
            Упрощённый шаблон
          </label>
          <select
            id="prod-plain-tpl-id"
            className="equipment-select"
            value={form.plain_template_id ?? ""}
            onChange={(e) =>
              store.setFormField(
                "plain_template_id",
                e.target.value ? Number(e.target.value) : null,
              )
            }
          >
            <option value="">Не выбран</option>
            {!hasCurrentPlainTemplate && (
              <option value={form.plain_template_id}>
                #{form.plain_template_id}
              </option>
            )}
            {printTemplates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-factory-id">
            Заводской номер
          </label>
          <select
            id="prod-factory-id"
            className="equipment-select"
            value={form.factory_number_id ?? ""}
            onChange={(e) =>
              store.setFormField(
                "factory_number_id",
                e.target.value ? Number(e.target.value) : null,
              )
            }
          >
            <option value="">Не выбран</option>
            {!hasCurrentFactory && (
              <option value={form.factory_number_id}>
                #{form.factory_number_id}
              </option>
            )}
            {factoryNumbers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.factory_number}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="products-subcard">
        <Toggle
          label="Контрактное производство"
          active={Boolean(form.contract_commissioning)}
          onChange={(val) => store.setFormField("contract_commissioning", val)}
        />
        {form.contract_commissioning && (
          <div className="equipment-grid-2">
            <div className="equipment-field-group">
              <span className="equipment-field-label">Роль контрагента</span>
              <RadioBtn
                items={[
                  {
                    name: "Владелец",
                    active: form.contract_role !== "producer",
                    action: () => store.setFormField("contract_role", "owner"),
                  },
                  {
                    name: "Производитель",
                    active: form.contract_role === "producer",
                    action: () =>
                      store.setFormField("contract_role", "producer"),
                  },
                ]}
              />
            </div>
            <Input
              label={
                form.contract_role === "producer"
                  ? "ИНН производителя (10–12 цифр)"
                  : "ИНН владельца (10–12 цифр)"
              }
              value={activeContractInn ?? ""}
              onChange={(e) =>
                store.setFormField(
                  form.contract_role === "producer"
                    ? "producer_inn"
                    : "owner_inn",
                  e.target.value,
                )
              }
              error={Boolean(formErrors.contract_inn)}
              msg={formErrors.contract_inn}
              placeholder="10 или 12 цифр"
            />
          </div>
        )}
      </div>

      {autoorderVisible && (
        <div className="products-subcard">
          <div className="equipment-field-group">
            <span className="equipment-field-label">Автозаказ кодов</span>
            <RadioBtn
              items={[
                {
                  name: "Глобальное значение (0)",
                  active: form.autoorder_mode === "global",
                  action: () => store.setFormField("autoorder_mode", "global"),
                },
                {
                  name: "Не заказывать (-1)",
                  active: form.autoorder_mode === "disabled",
                  action: () =>
                    store.setFormField("autoorder_mode", "disabled"),
                },
                {
                  name: "Своё количество",
                  active: form.autoorder_mode === "custom",
                  action: () => store.setFormField("autoorder_mode", "custom"),
                },
              ]}
            />
          </div>
          {form.autoorder_mode === "custom" && (
            <Input
              type="number"
              min={1}
              label="Количество кодов для автозаказа"
              value={form.autoorder_custom ?? ""}
              onChange={(e) =>
                store.setFormField("autoorder_custom", e.target.value)
              }
              error={Boolean(formErrors.autoorder_custom)}
              msg={formErrors.autoorder_custom}
              placeholder="Например, 5000"
            />
          )}
        </div>
      )}

      <div className="products-section-title">Флаги и автоматизация</div>

      <div className="products-toggle-grid">
        <Toggle
          label="Импорт (is_imported)"
          active={Boolean(form.is_imported)}
          onChange={(val) => store.setFormField("is_imported", val)}
        />
        {vetVisible && (
          <Toggle
            label={
              pg === VET_BIO_GROUP
                ? "Сырьё подконтрольно ВЕТИС"
                : "Подконтрольность ВЕТИС (обязательно)"
            }
            active={Boolean(form.vet_control)}
            disabled={vsdRequired}
            onChange={(val) => store.setFormField("vet_control", val)}
          />
        )}
        <Toggle
          label="Автоотправка нанесения"
          active={Boolean(form.auto_send_apply)}
          onChange={(val) => store.setFormField("auto_send_apply", val)}
        />
        <Toggle
          label="Автоотправка ввода в оборот"
          active={Boolean(form.auto_send_introduce)}
          onChange={(val) => store.setFormField("auto_send_introduce", val)}
        />
        <Toggle
          label="Автоотправка агрегации"
          active={Boolean(form.auto_send_aggregate)}
          onChange={(val) => store.setFormField("auto_send_aggregate", val)}
        />
        <Toggle
          label="Автоэкспорт в 1С"
          active={Boolean(form.auto_export_to_1c)}
          onChange={(val) => store.setFormField("auto_export_to_1c", val)}
        />
        <Toggle
          label="Пропуск сериализации"
          active={Boolean(form.auto_skip_serialization)}
          onChange={(val) =>
            store.setFormField("auto_skip_serialization", val)
          }
        />
        <Toggle
          label="Экспорт данных (use_data_export)"
          active={Boolean(form.use_data_export)}
          onChange={(val) => store.setFormField("use_data_export", val)}
        />
        <Toggle
          label="В архиве (archived)"
          active={Boolean(form.archived)}
          onChange={(val) => store.setFormField("archived", val)}
        />
      </div>
    </div>
  );
});
