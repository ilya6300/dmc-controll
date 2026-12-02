import React from "react";
import { observer } from "mobx-react-lite";
import { Input, Text } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";

export const ProductSetContentsTab = observer(() => {
  const store = productsStore;
  const { filteredSetContents, setContentSearch, setContents, drawerMode } = store;

  return (
    <div className="products-section">
      <Text variant="subt">
        Состав набора (BUNDLE) читается с сервера отдельно и в сохранение карточки не входит.
      </Text>

      {drawerMode === "create" ? (
        <Text variant="subt">
          Состав набора доступен после создания карточки товара.
        </Text>
      ) : (
        <>
          <Input
            placeholder="Поиск компонента по имени…"
            aria-label="Поиск компонента набора по имени"
            value={setContentSearch}
            onChange={(e) => store.setSetContentSearch(e.target.value)}
          />

          {filteredSetContents.length === 0 ? (
            <Text variant="subt">
              {setContents.length === 0
                ? "Состав набора пуст"
                : "Компоненты по запросу не найдены"}
            </Text>
          ) : (
            <div className="equipment-table-wrap">
              <table className="equipment-table">
                <thead>
                  <tr>
                    <th>GTIN компонента</th>
                    <th>Наименование</th>
                    <th style={{ width: 120 }}>Количество</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSetContents.map((item, idx) => (
                    <tr
                      key={`${item.gtin}-${idx}`}
                      style={{ cursor: "default" }}
                    >
                      <td className="products-mono">{item.gtin}</td>
                      <td>{item.name || "—"}</td>
                      <td className="products-mono">{item.amount ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
});
