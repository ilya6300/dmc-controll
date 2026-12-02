import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Input, Text, Toggle } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import { ARTICLE_OVERRIDE_FIELDS } from "../../../constants/products";
import { TrashIcon } from "../../icons/Icons";

export const ProductArticlesTab = observer(() => {
  const store = productsStore;
  const { filteredArticles, articleSearch, printTemplates, factoryNumbers } = store;
  const [expandedKeys, setExpandedKeys] = useState({});

  const toggleExpand = (key) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="products-section">
      <Container justify="between" align="center" gap={10}>
        <div style={{ flex: "1 1 220px" }}>
          <Input
            placeholder="Поиск артикула по имени…"
            aria-label="Поиск артикула по имени"
            value={articleSearch}
            onChange={(e) => store.setArticleSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={store.addArticle}>
          + Добавить артикул
        </Button>
      </Container>

      {filteredArticles.length === 0 ? (
        <Text variant="subt">
          {store.articles.length === 0
            ? "Артикулы не добавлены"
            : "Артикулы по запросу не найдены"}
        </Text>
      ) : (
        filteredArticles.map((art, idx) => {
          const enabledCount = Object.values(art.enabledOverrides || {}).filter(Boolean).length;
          const isExpanded = Boolean(expandedKeys[art._localKey]);

          return (
            <div key={art._localKey} className="products-subcard">
              <div className="products-subcard-header">
                <Text variant="p">
                  <strong>
                    Артикул #{idx + 1}
                    {art.code ? ` (${art.code})` : ""}
                  </strong>
                  {art.id != null ? ` · ID ${art.id}` : " · новый"}
                </Text>
                <Container w="auto" align="center" gap={8}>
                  <Button
                    variant="outline"
                    onClick={() => toggleExpand(art._localKey)}
                  >
                    {isExpanded
                      ? "Скрыть перекрытия"
                      : `Перекрытия (${enabledCount})`}
                  </Button>
                  <Button
                    variant="error"
                    aria-label="Удалить артикул"
                    title="Удалить артикул"
                    style={{ minWidth: 34, padding: "0 8px" }}
                    onClick={() => store.removeArticle(art._localKey)}
                  >
                    <TrashIcon size={14} />
                  </Button>
                </Container>
              </div>

              <div className="equipment-grid-2">
                <Input
                  label="Код артикула (code)"
                  value={art.code ?? ""}
                  onChange={(e) =>
                    store.updateArticleField(art._localKey, "code", e.target.value)
                  }
                  placeholder="Уникальный код"
                />
                <Input
                  label="Имя артикула (name)"
                  value={art.name ?? ""}
                  onChange={(e) =>
                    store.updateArticleField(art._localKey, "name", e.target.value)
                  }
                  placeholder="Наименование варианта"
                />
              </div>

              {isExpanded && (
                <div style={{ paddingTop: 6 }}>
                  <div className="products-section-title" style={{ marginBottom: 8 }}>
                    Перекрытия полей карточки (отправляются только включённые)
                  </div>

                  {ARTICLE_OVERRIDE_FIELDS.map((field) => {
                    const enabled = Boolean(art.enabledOverrides?.[field.key]);
                    const val = art.overrideValues?.[field.key];

                    return (
                      <div key={field.key} className="products-override-row">
                        <Toggle
                          label={field.label}
                          active={enabled}
                          onChange={(next) =>
                            store.toggleArticleOverride(
                              art._localKey,
                              field.key,
                              next,
                            )
                          }
                        />
                        <div>
                          {field.type === "boolean" ? (
                            <Toggle
                              label={Boolean(val) ? "Да" : "Нет"}
                              active={Boolean(val)}
                              disabled={!enabled}
                              onChange={(next) =>
                                store.updateArticleOverrideValue(
                                  art._localKey,
                                  field.key,
                                  next,
                                )
                              }
                            />
                          ) : field.type === "template" ? (
                            <select
                              className="equipment-select"
                              disabled={!enabled}
                              value={val ?? ""}
                              onChange={(e) =>
                                store.updateArticleOverrideValue(
                                  art._localKey,
                                  field.key,
                                  e.target.value ? Number(e.target.value) : null,
                                )
                              }
                            >
                              <option value="">Не выбран</option>
                              {printTemplates.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          ) : field.type === "factory" ? (
                            <select
                              className="equipment-select"
                              disabled={!enabled}
                              value={val ?? ""}
                              onChange={(e) =>
                                store.updateArticleOverrideValue(
                                  art._localKey,
                                  field.key,
                                  e.target.value ? Number(e.target.value) : null,
                                )
                              }
                            >
                              <option value="">Не выбран</option>
                              {factoryNumbers.map((f) => (
                                <option key={f.id} value={f.id}>
                                  {f.factory_number}
                                </option>
                              ))}
                            </select>
                          ) : field.type === "number" ? (
                            <Input
                              type="number"
                              min={0}
                              disabled={!enabled}
                              value={val ?? 0}
                              onChange={(e) =>
                                store.updateArticleOverrideValue(
                                  art._localKey,
                                  field.key,
                                  e.target.value,
                                )
                              }
                            />
                          ) : (
                            <Input
                              disabled={!enabled}
                              value={val ?? ""}
                              onChange={(e) =>
                                store.updateArticleOverrideValue(
                                  art._localKey,
                                  field.key,
                                  e.target.value,
                                )
                              }
                              placeholder={field.label}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
});
