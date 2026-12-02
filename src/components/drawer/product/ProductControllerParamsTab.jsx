import React from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Input, Text } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import { TrashIcon } from "../../icons/Icons";

export const ProductControllerParamsTab = observer(() => {
  const store = productsStore;
  const { controllerParams, aggregates } = store;

  return (
    <div className="products-section">
      <Container justify="between" align="center" gap={10}>
        <Text variant="subt">
          Значения регистров и coil контроллера для фасовок продукта
        </Text>
        <Button variant="outline" onClick={store.addControllerParam}>
          + Добавить параметр
        </Button>
      </Container>

      {controllerParams.length === 0 ? (
        <Text variant="subt">Параметры контроллера не заданы</Text>
      ) : (
        controllerParams.map((param, idx) => (
          <div key={param._localKey} className="products-subcard">
            <div className="products-subcard-header">
              <Text variant="p">
                <strong>Параметр #{idx + 1}</strong>
                {param.id != null ? ` (ID ${param.id})` : " (новый)"}
              </Text>
              <Button
                variant="error"
                aria-label="Удалить параметр"
                title="Удалить параметр"
                style={{ minWidth: 34, padding: "0 8px" }}
                onClick={() => store.removeControllerParam(param._localKey)}
              >
                <TrashIcon size={14} />
              </Button>
            </div>

            <div className="equipment-grid-2">
              <div className="equipment-field-group">
                <label className="equipment-field-label">Фасовка (node_id)</label>
                <select
                  className="equipment-select"
                  value={param._nodeLocalKey || ""}
                  onChange={(e) =>
                    store.updateControllerParamField(
                      param._localKey,
                      "_nodeLocalKey",
                      e.target.value,
                    )
                  }
                >
                  <option value="">Без привязки к фасовке</option>
                  {aggregates.map((aggr) => (
                    <option key={aggr._localKey} value={aggr._localKey}>
                      Ур. {aggr.level} — {aggr.name || "Без имени"}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Имя узла (node_name)"
                value={param.node_name ?? ""}
                onChange={(e) =>
                  store.updateControllerParamField(
                    param._localKey,
                    "node_name",
                    e.target.value,
                  )
                }
                placeholder="Имя фасовки или узла"
              />

              <div className="equipment-field-group">
                <label className="equipment-field-label">Тип адреса</label>
                <select
                  className="equipment-select"
                  value={param.address_type || "register"}
                  onChange={(e) =>
                    store.updateControllerParamField(
                      param._localKey,
                      "address_type",
                      e.target.value,
                    )
                  }
                >
                  <option value="register">register</option>
                  <option value="coil">coil</option>
                </select>
              </div>

              <Input
                type="number"
                min={0}
                label="Адрес"
                value={param.address ?? 0}
                onChange={(e) =>
                  store.updateControllerParamField(
                    param._localKey,
                    "address",
                    Number(e.target.value),
                  )
                }
              />

              <Input
                type="number"
                label="Значение"
                value={param.value ?? 0}
                onChange={(e) =>
                  store.updateControllerParamField(
                    param._localKey,
                    "value",
                    Number(e.target.value),
                  )
                }
              />

              <Input
                label="Пояснение (description)"
                value={param.description ?? ""}
                onChange={(e) =>
                  store.updateControllerParamField(
                    param._localKey,
                    "description",
                    e.target.value,
                  )
                }
                placeholder="Необязательно"
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
});
