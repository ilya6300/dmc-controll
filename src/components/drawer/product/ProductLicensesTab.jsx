import React from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Input, Text } from "@dmc/ui";
import productsStore from "../../../stores/ProductsStore";
import { TrashIcon } from "../../icons/Icons";

export const ProductLicensesTab = observer(() => {
  const store = productsStore;
  const { filteredLicenses, licenseSearch } = store;

  return (
    <div className="products-section">
      <Container justify="between" align="center" gap={10}>
        <div style={{ flex: "1 1 220px" }}>
          <Input
            placeholder="Поиск лицензии по номеру…"
            aria-label="Поиск лицензии по номеру"
            value={licenseSearch}
            onChange={(e) => store.setLicenseSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={store.addLicense}>
          + Добавить лицензию
        </Button>
      </Container>

      {filteredLicenses.length === 0 ? (
        <Text variant="subt">
          {store.licenses.length === 0
            ? "Лицензии на производство не добавлены"
            : "Лицензии по запросу не найдены"}
        </Text>
      ) : (
        filteredLicenses.map((lic, idx) => (
          <div key={lic._localKey} className="products-subcard">
            <div className="products-subcard-header">
              <Text variant="p">
                <strong>
                  Лицензия #{idx + 1}
                  {lic.lic_number ? ` — ${lic.lic_number}` : ""}
                </strong>
              </Text>
              <Button
                variant="error"
                aria-label="Удалить лицензию"
                title="Удалить лицензию"
                style={{ minWidth: 34, padding: "0 8px" }}
                onClick={() => store.removeLicense(lic._localKey)}
              >
                <TrashIcon size={14} />
              </Button>
            </div>

            <div className="equipment-grid-2">
              <Input
                label="Номер лицензии"
                value={lic.lic_number ?? ""}
                onChange={(e) =>
                  store.updateLicenseField(
                    lic._localKey,
                    "lic_number",
                    e.target.value,
                  )
                }
                placeholder="Номер лицензии"
              />

              <div className="equipment-field-group">
                <label className="equipment-field-label">Дата (ГГГГ-ММ-ДД)</label>
                <input
                  type="date"
                  className="equipment-select"
                  value={lic.lic_date ?? ""}
                  onChange={(e) =>
                    store.updateLicenseField(
                      lic._localKey,
                      "lic_date",
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
});
