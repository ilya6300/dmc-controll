import React from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Input, Text } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import { CERT_TYPES, WATER_GROUP } from "../../../constants/products";
import { TrashIcon } from "../../icons/Icons";

export const ProductCertsTab = observer(() => {
  const store = productsStore;
  const { filteredCerts, certSearch, form } = store;
  const isWater = form.pg === WATER_GROUP;

  return (
    <div className="products-section">
      <Container justify="between" align="center" gap={10}>
        <div style={{ flex: "1 1 220px" }}>
          <Input
            placeholder="Поиск сертификата по номеру…"
            aria-label="Поиск сертификата по номеру"
            value={certSearch}
            onChange={(e) => store.setCertSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={store.addCert}>
          + Добавить сертификат
        </Button>
      </Container>

      {filteredCerts.length === 0 ? (
        <Text variant="subt">
          {store.certs.length === 0
            ? "Сертификаты не добавлены"
            : "Сертификаты по запросу не найдены"}
        </Text>
      ) : (
        filteredCerts.map((cert, idx) => (
          <div key={cert._localKey} className="products-subcard">
            <div className="products-subcard-header">
              <Text variant="p">
                <strong>
                  Сертификат #{idx + 1}
                  {cert.cert_number ? ` — ${cert.cert_number}` : ""}
                </strong>
              </Text>
              <Button
                variant="error"
                aria-label="Удалить сертификат"
                title="Удалить сертификат"
                style={{ minWidth: 34, padding: "0 8px" }}
                onClick={() => store.removeCert(cert._localKey)}
              >
                <TrashIcon size={14} />
              </Button>
            </div>

            <div className="equipment-grid-2">
              <div className="equipment-field-group">
                <label className="equipment-field-label">Тип документа</label>
                <select
                  className="equipment-select"
                  value={cert.cert_type || "CONFORMITY_CERTIFICATE"}
                  onChange={(e) =>
                    store.updateCertField(
                      cert._localKey,
                      "cert_type",
                      e.target.value,
                    )
                  }
                >
                  {CERT_TYPES.map((ct) => (
                    <option key={ct.value} value={ct.value}>
                      {ct.label}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Номер сертификата"
                value={cert.cert_number ?? ""}
                onChange={(e) =>
                  store.updateCertField(
                    cert._localKey,
                    "cert_number",
                    e.target.value,
                  )
                }
                placeholder="Номер документа"
              />

              <div className="equipment-field-group">
                <label className="equipment-field-label">Дата (ГГГГ-ММ-ДД)</label>
                <input
                  type="date"
                  className="equipment-select"
                  value={cert.cert_date ?? ""}
                  onChange={(e) =>
                    store.updateCertField(
                      cert._localKey,
                      "cert_date",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div className="equipment-field-group">
                <label className="equipment-field-label">Приоритет</label>
                <select
                  className="equipment-select"
                  value={Number(cert.priority ?? 0)}
                  onChange={(e) =>
                    store.updateCertField(
                      cert._localKey,
                      "priority",
                      Number(e.target.value),
                    )
                  }
                >
                  <option value={0}>0 — Обычный</option>
                  <option value={1}>1 — Выбирать первым</option>
                </select>
              </div>
            </div>

            {isWater && (
              <Input
                label="Номер скважины (well_number)"
                value={cert.well_number ?? ""}
                onChange={(e) =>
                  store.updateCertField(
                    cert._localKey,
                    "well_number",
                    e.target.value,
                  )
                }
                placeholder="Для группы water"
              />
            )}
          </div>
        ))
      )}
    </div>
  );
});
