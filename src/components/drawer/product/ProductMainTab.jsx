import React from "react";
import { observer } from "mobx-react-lite";
import { Input } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import {
  ASSORTMENT_REQUIRED_GROUPS,
  LIFETIME_UNITS,
  PRODUCT_TYPES,
} from "../../../constants/products";

function getGroupOptionValue(group) {
  if (!group) return "NaN";
  if (group.id === "NaN" || group.name === "NaN") return "NaN";
  if (typeof group.id === "number" && group.name) return group.name;
  return String(group.id ?? group.name ?? "NaN");
}

function getGroupOptionLabel(group) {
  if (!group) return "";
  return group.description || group.name || String(group.id ?? "");
}

export const ProductMainTab = observer(() => {
  const store = productsStore;
  const {
    form,
    formErrors,
    drawerMode,
    productGroups,
  } = store;

  const isCreate = drawerMode === "create";
  const pg = form.pg || "NaN";
  const isAssortmentRequired = ASSORTMENT_REQUIRED_GROUPS.includes(pg);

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

      <div className="equipment-field-group">
        <label className="equipment-field-label" htmlFor="prod-short-name">
          Описание товара (short_name)
        </label>
        <textarea
          id="prod-short-name"
          className="equipment-textarea"
          rows={4}
          value={form.short_name ?? ""}
          onChange={(e) => store.setFormField("short_name", e.target.value)}
          placeholder="Описание товара"
        />
      </div>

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
            Честный знак
          </label>
          <select
            id="prod-pg"
            className="equipment-select"
            value={pg}
            onChange={(e) => store.setFormField("pg", e.target.value)}
          >
            {productGroups.length === 0 ? (
              <option value="NaN">Не маркируется</option>
            ) : (
              productGroups.map((g) => {
                const val = getGroupOptionValue(g);
                return (
                  <option key={`${g.id}-${val}`} value={val}>
                    {getGroupOptionLabel(g)}
                  </option>
                );
              })
            )}
            {pg !== "NaN" &&
              !productGroups.some((g) => getGroupOptionValue(g) === pg) && (
                <option value={pg}>{pg}</option>
              )}
          </select>
        </div>

        <div className="equipment-field-group">
          <label className="equipment-field-label" htmlFor="prod-pg-ez">
            Электронный знак
          </label>
          <select
            id="prod-pg-ez"
            className="equipment-select"
            value={form.pg_ez || "NaN"}
            onChange={(e) => store.setFormField("pg_ez", e.target.value)}
          >
            {productGroups.length === 0 ? (
              <option value="NaN">Не маркируется</option>
            ) : (
              productGroups.map((g) => {
                const val = getGroupOptionValue(g);
                return (
                  <option key={`${g.id}-${val}`} value={val}>
                    {getGroupOptionLabel(g)}
                  </option>
                );
              })
            )}
            {form.pg_ez &&
              form.pg_ez !== "NaN" &&
              !productGroups.some(
                (g) => getGroupOptionValue(g) === form.pg_ez,
              ) && <option value={form.pg_ez}>{form.pg_ez}</option>}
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
    </div>
  );
});
