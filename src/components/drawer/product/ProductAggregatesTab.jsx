import React from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Input, Text, Toggle } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import { TrashIcon } from "../../icons/Icons";

export const ProductAggregatesTab = observer(() => {
  const store = productsStore;
  const {
    filteredAggregates,
    aggregateSearch,
    printTemplates,
    codeGenerators,
  } = store;

  return (
    <div className="products-section">
      <Container justify="between" align="center" gap={10}>
        <div style={{ flex: "1 1 220px" }}>
          <Input
            placeholder="Поиск фасовки по имени…"
            aria-label="Поиск фасовки по имени"
            value={aggregateSearch}
            onChange={(e) => store.setAggregateSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={store.addAggregate}>
          + Добавить фасовку
        </Button>
      </Container>

      {filteredAggregates.length === 0 ? (
        <Text variant="subt">
          {store.aggregates.length === 0
            ? "Фасовки не добавлены"
            : "Фасовки по запросу не найдены"}
        </Text>
      ) : (
        filteredAggregates.map((aggr) => {
          const hasTpl =
            !aggr.template_id ||
            printTemplates.some((t) => Number(t.id) === Number(aggr.template_id));
          const hasPlain =
            !aggr.plain_template_id ||
            printTemplates.some(
              (t) => Number(t.id) === Number(aggr.plain_template_id),
            );
          const hasGen =
            !aggr.code_generator_template_id ||
            codeGenerators.some(
              (g) => Number(g.id) === Number(aggr.code_generator_template_id),
            );

          return (
            <div key={aggr._localKey} className="products-subcard">
              <div className="products-subcard-header">
                <Text variant="p">
                  <strong>
                    Уровень {aggr.level}
                    {aggr.name ? ` — ${aggr.name}` : ""}
                  </strong>
                  {aggr.id != null ? ` (#${aggr.id})` : " (новая)"}
                </Text>
                <Button
                  variant="error"
                  aria-label="Удалить фасовку"
                  title="Удалить фасовку"
                  style={{ minWidth: 34, padding: "0 8px" }}
                  onClick={() => store.removeAggregate(aggr._localKey)}
                >
                  <TrashIcon size={14} />
                </Button>
              </div>

              <div className="equipment-grid-2">
                <Input
                  type="number"
                  min={0}
                  label="Уровень (level)"
                  value={aggr.level ?? 1}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "level",
                      Number(e.target.value),
                    )
                  }
                />
                <Input
                  type="number"
                  min={1}
                  label="Вложений (size)"
                  value={aggr.size ?? 1}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "size",
                      Number(e.target.value),
                    )
                  }
                />
                <Input
                  label="Полное имя (name)"
                  value={aggr.name ?? ""}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "name",
                      e.target.value,
                    )
                  }
                  placeholder="Например, Короб"
                />
                <Input
                  label="Краткое имя (short_name)"
                  value={aggr.short_name ?? ""}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "short_name",
                      e.target.value,
                    )
                  }
                  placeholder="Кратко"
                />
              </div>

              {Number(aggr.level) > 0 && (
                <Input
                  label="GTIN агрегата (aggr_gtin)"
                  value={aggr.aggr_gtin ?? ""}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "aggr_gtin",
                      e.target.value,
                    )
                  }
                  placeholder="Необязательно"
                />
              )}

              <div className="equipment-grid-2">
                <div className="equipment-field-group">
                  <label className="equipment-field-label">
                    Шаблон этикетки
                  </label>
                  <select
                    className="equipment-select"
                    value={aggr.template_id ?? ""}
                    onChange={(e) =>
                      store.updateAggregateField(
                        aggr._localKey,
                        "template_id",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  >
                    <option value="">Не выбран</option>
                    {!hasTpl && (
                      <option value={aggr.template_id}>
                        #{aggr.template_id}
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
                  <label className="equipment-field-label">
                    Упрощённый шаблон
                  </label>
                  <select
                    className="equipment-select"
                    value={aggr.plain_template_id ?? ""}
                    onChange={(e) =>
                      store.updateAggregateField(
                        aggr._localKey,
                        "plain_template_id",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  >
                    <option value="">Не выбран</option>
                    {!hasPlain && (
                      <option value={aggr.plain_template_id}>
                        #{aggr.plain_template_id}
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
                  <label className="equipment-field-label">
                    Генератор кодов
                  </label>
                  <select
                    className="equipment-select"
                    value={aggr.code_generator_template_id ?? ""}
                    onChange={(e) =>
                      store.updateAggregateField(
                        aggr._localKey,
                        "code_generator_template_id",
                        e.target.value ? Number(e.target.value) : null,
                      )
                    }
                  >
                    <option value="">Не выбран</option>
                    {!hasGen && (
                      <option value={aggr.code_generator_template_id}>
                        #{aggr.code_generator_template_id}
                      </option>
                    )}
                    {codeGenerators.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  className="equipment-field-group"
                  style={{ justifyContent: "flex-end" }}
                >
                  <Toggle
                    label="Печать без сериализации (print_only)"
                    active={Boolean(aggr.print_only)}
                    onChange={(val) =>
                      store.updateAggregateField(
                        aggr._localKey,
                        "print_only",
                        val,
                      )
                    }
                  />
                </div>

                <Input
                  type="number"
                  min={1}
                  label="Строк на этикетке (rows)"
                  value={aggr.rows ?? 1}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "rows",
                      Number(e.target.value),
                    )
                  }
                />
                <Input
                  type="number"
                  min={0}
                  label="Ширина этикетки, мм (width_mm)"
                  value={aggr.width_mm ?? 0}
                  onChange={(e) =>
                    store.updateAggregateField(
                      aggr._localKey,
                      "width_mm",
                      Number(e.target.value),
                    )
                  }
                />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
});
