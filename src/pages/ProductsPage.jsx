import React, { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Box,
  Button,
  Container,
  Input,
  RadioBtn,
  Text,
  ThemeSelect,
} from "@dmc/ui";
import productsStore from "../stores/ProductsStore";
import { PRODUCT_TYPE_MAP } from "../constants/products";
import { ProductFormDrawer } from "../components/drawer/ProductFormDrawer";
import { ArchiveIcon } from "../components/icons/Icons";

export const ProductsPage = observer(() => {
  const store = productsStore;
  const [groupsMenuOpen, setGroupsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    store.loadReferences();
    store.loadProducts();
  }, [store]);

  useEffect(() => {
    if (!groupsMenuOpen) return undefined;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setGroupsMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [groupsMenuOpen]);

  const archivedItems = [
    {
      name: "Все",
      active: store.archivedFilter === "all",
      action: () => store.setArchivedFilter("all"),
    },
    {
      name: "Активные",
      active: store.archivedFilter === "active",
      action: () => store.setArchivedFilter("active"),
    },
    {
      name: "Архивные",
      active: store.archivedFilter === "archived",
      action: () => store.setArchivedFilter("archived"),
    },
  ];

  const isInitialLoading = store.loading && !store.hasLoadedOnce;
  const groupMap = store.productGroupMap;

  return (
    <>
      <Container justify="between" align="center" gap={12}>
        <Container w="auto" direction="col" gap={4}>
          <Text variant="title">Продукция</Text>
          <Text variant="subt">
            Карточки товаров ({store.products.length})
          </Text>
        </Container>

        <Container w="auto" align="center" gap={10}>
          <ThemeSelect />
          <Button
            variant="outline"
            disabled={store.loading}
            onClick={store.loadProducts}
          >
            Обновить
          </Button>
          <Button variant="primary" onClick={store.openCreateDrawer}>
            + Добавить товар
          </Button>
        </Container>
      </Container>

      <Box>
        <div className="products-toolbar">
          <div style={{ minWidth: 240, flex: "1 1 280px", maxWidth: 400 }}>
            <Input
              placeholder="Поиск по наименованию…"
              aria-label="Поиск продукции по наименованию"
              value={store.searchQuery}
              onChange={(e) => store.setSearchQuery(e.target.value)}
            />
          </div>

          <div className="products-filters-row">
            <div
              className="equipment-filter-chips"
              onClick={(e) => {
                if (e.target instanceof HTMLElement) {
                  e.target.blur();
                }
              }}
            >
              <RadioBtn items={archivedItems} />
            </div>

            <div className="products-group-dropdown" ref={dropdownRef}>
              <Button
                variant="outline"
                onClick={() => setGroupsMenuOpen((prev) => !prev)}
              >
                {store.selectedProductGroups.length > 0
                  ? `Товарные группы (${store.selectedProductGroups.length})`
                  : "Товарные группы"}
              </Button>

              {groupsMenuOpen && (
                <div className="products-group-popover">
                  <Container justify="between" align="center" gap={8}>
                    <Text variant="p">
                      <strong>Товарные группы</strong>
                    </Text>
                    {store.selectedProductGroups.length > 0 && (
                      <Button
                        variant="outline"
                        onClick={store.clearProductGroupFilters}
                      >
                        Сбросить
                      </Button>
                    )}
                  </Container>

                  {store.productGroups.length === 0 ? (
                    <Text variant="subt">Справочник групп не загружен</Text>
                  ) : (
                    <div className="products-group-list">
                      {store.productGroups.map((group) => {
                        const checked = store.selectedProductGroups.includes(
                          group.id,
                        );
                        return (
                          <label
                            key={group.id}
                            className="products-group-option"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                store.toggleProductGroupFilter(group.id)
                              }
                            />
                            <span>
                              {group.name
                                ? `${group.name} (${group.id})`
                                : group.id}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {store.error && (
          <div className="equipment-error-banner" role="alert">
            {store.error}
          </div>
        )}

        {isInitialLoading ? (
          <Text variant="p">Загрузка списка продукции…</Text>
        ) : !store.loading && store.products.length === 0 ? (
          <Text variant="p">Товары не найдены</Text>
        ) : store.products.length > 0 ? (
          <div className="equipment-table-wrap">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>GTIN</th>
                  <th>Наименование</th>
                  <th>Тип</th>
                  <th>Товарная группа</th>
                  <th>Статус</th>
                  <th style={{ width: 140 }}>Архивация</th>
                </tr>
              </thead>
              <tbody>
                {store.products.map((product) => {
                  const isArchived = Boolean(product.archived);
                  const isBusy = store.archivingGtin === product.gtin;

                  return (
                    <tr
                      key={product.gtin}
                      onClick={() => store.openEditDrawer(product)}
                    >
                      <td className="products-mono">{product.gtin}</td>
                      <td>{product.name || "—"}</td>
                      <td>
                        {PRODUCT_TYPE_MAP[product.type] || product.type || "—"}
                      </td>
                      <td>
                        {product.pg
                          ? groupMap[product.pg] || product.pg
                          : "—"}
                      </td>
                      <td>
                        <span
                          className={`products-status-text ${
                            isArchived
                              ? "products-status-text--muted"
                              : "products-status-text--ok"
                          }`}
                        >
                          {isArchived ? "В архиве" : "Активен"}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => store.toggleProductArchived(product)}
                        >
                          <ArchiveIcon />
                          <span>
                            {isBusy
                              ? "…"
                              : isArchived
                                ? "Восстановить"
                                : "В архив"}
                          </span>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </Box>

      <ProductFormDrawer />
    </>
  );
});
