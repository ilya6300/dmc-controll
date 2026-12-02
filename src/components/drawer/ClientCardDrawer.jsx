import React from "react";
import { observer } from "mobx-react-lite";
import {
  Button,
  Container,
  Input,
  SideDrawer,
  SideDrawerCloseButton,
  Text,
} from "@dmc/ui";
import licensingStore from "../../stores/LicensingStore";
import {
  decodePcData,
  formatDateOnly,
  formatDateTime,
  getDaysUntilDate,
} from "../../utils/licensing";
import { TrashIcon } from "../icons/Icons";

function renderDaysBadge(days) {
  if (days === null || days === undefined) return null;
  if (days < 0) {
    return (
      <span className="licensing-badge licensing-badge--error">
        Истекла {Math.abs(days)} дн. назад
      </span>
    );
  }
  if (days <= 14) {
    return (
      <span className="licensing-badge licensing-badge--warn">
        Осталось {days} дн.
      </span>
    );
  }
  return (
    <span className="licensing-badge licensing-badge--ok">
      Осталось {days} дн.
    </span>
  );
}

export const ClientCardDrawer = observer(() => {
  const store = licensingStore;
  const {
    drawerOpen,
    drawerClient,
    drawerLoading,
    drawerError,
    drawerPinSearch,
    drawerAvailableLicences,
    selectedPin,
    saving,
    deleting,
  } = store;

  const mergedFromList = drawerClient
    ? store.mergedClients.find(
        (item) => String(item.id) === String(drawerClient.id),
      )
    : null;

  const registeredRecord = drawerClient
    ? store.registeredClients.find(
        (item) => String(item.client_id) === String(drawerClient.id),
      )
    : null;

  const mergedClient = mergedFromList || drawerClient;

  const currentLicenceKey =
    mergedClient?.licence_key || registeredRecord?.licence_key || "";
  const rawValidUntil =
    mergedClient?.valid_until || registeredRecord?.valid_until || "";
  const currentValidUntil = rawValidUntil ? formatDateOnly(rawValidUntil) : "";
  const currentValidDays =
    mergedClient?.valid_days ??
    (rawValidUntil ? getDaysUntilDate(rawValidUntil) : null);

  const decodedPcData = decodePcData(drawerClient?.pc_data);

  return (
    <SideDrawer
      open={drawerOpen}
      onClose={store.closeDrawer}
      title={drawerClient?.name || "Клиент DMC"}
      titleId="client-drawer-title"
      w={560}
      toolbar={<SideDrawerCloseButton onClick={store.closeDrawer} />}
      footer={
        <Container justify="between" align="center" gap={8}>
          <div>
            {drawerClient && (
              <Button
                variant="error"
                aria-label={deleting ? "Удаление…" : "Удалить клиента"}
                title={deleting ? "Удаление…" : "Удалить запись клиента"}
                style={{ minWidth: 38, padding: "0 10px" }}
                disabled={saving || deleting || drawerLoading}
                onClick={() =>
                  store.requestDeleteSingle(
                    drawerClient.id,
                    drawerClient.name,
                  )
                }
              >
                <TrashIcon />
              </Button>
            )}
          </div>
          <Button
            variant="outline"
            disabled={saving || deleting}
            onClick={store.closeDrawer}
          >
            Закрыть
          </Button>
        </Container>
      }
    >
      <Container direction="col" gap={16}>
        {drawerError && (
          <div className="equipment-error-banner" role="alert">
            {drawerError}
          </div>
        )}

        {drawerLoading ? (
          <Text variant="p">Загрузка карточки клиента…</Text>
        ) : drawerClient ? (
          <>
            <div className="equipment-grid-2">
              <div className="equipment-field-group">
                <span className="equipment-field-label">ID установки</span>
                <Text variant="p">{drawerClient.id}</Text>
              </div>
              <div className="equipment-field-group">
                <span className="equipment-field-label">Тип</span>
                <Text variant="p">{drawerClient.type || "—"}</Text>
              </div>
              <div className="equipment-field-group">
                <span className="equipment-field-label">Версия</span>
                <Text variant="p">{drawerClient.version || "—"}</Text>
              </div>
              <div className="equipment-field-group">
                <span className="equipment-field-label">Последняя сессия</span>
                <Text variant="p">
                  {formatDateTime(drawerClient.last_session)}
                </Text>
              </div>
            </div>

            <div className="equipment-field-group">
              <span className="equipment-field-label">
                Данные о компьютере (pc_data)
              </span>
              {decodedPcData ? (
                <pre className="licensing-pc-data">{decodedPcData}</pre>
              ) : (
                <Text variant="subt">Данных об оборудовании нет</Text>
              )}
            </div>

            <div className="equipment-field-group">
              <span className="equipment-field-label">Текущая лицензия</span>
              {currentLicenceKey ? (
                <div className="licensing-info-card">
                  <Container w="auto" direction="col" gap={4}>
                    <Text variant="p">
                      <strong>PIN:</strong> {currentLicenceKey}
                    </Text>
                    <Container w="auto" align="center" gap={8}>
                      <Text variant="subt">
                        Действует до: {currentValidUntil || "—"}
                      </Text>
                      {renderDaysBadge(currentValidDays)}
                    </Container>
                  </Container>
                  <Button
                    variant="outline"
                    disabled={saving || deleting}
                    onClick={() =>
                      store.unregisterCurrentLicence(drawerClient.id)
                    }
                  >
                    {saving ? "Снятие…" : "Снять лицензию"}
                  </Button>
                </div>
              ) : (
                <Text variant="subt">Лицензия не назначена</Text>
              )}
            </div>

            <div className="equipment-field-group">
              <span className="equipment-field-label">
                Назначить свободный ключ MACT
              </span>
              <Input
                placeholder="Поиск свободного ключа по PIN…"
                aria-label="Поиск свободного ключа по PIN"
                value={drawerPinSearch}
                onChange={(e) => store.setDrawerPinSearch(e.target.value)}
              />
              {drawerAvailableLicences.length === 0 ? (
                <Text variant="subt">Нет доступных свободных ключей</Text>
              ) : (
                <div className="licensing-pin-list">
                  {drawerAvailableLicences.map((lic) => {
                    const isSelected = selectedPin === lic.pin;
                    return (
                      <button
                        key={lic.pin}
                        type="button"
                        className="licensing-pin-option"
                        data-selected={isSelected ? "true" : "false"}
                        onClick={() => store.setSelectedPin(lic.pin)}
                      >
                        <div>
                          <div>
                            <strong>{lic.pin}</strong>
                          </div>
                          <div style={{ fontSize: 12, opacity: 0.8 }}>
                            {lic.lic_type || "—"} · до{" "}
                            {formatDateOnly(lic.valid_until) || "—"} (
                            {lic.valid_days ?? "—"} дн.)
                          </div>
                        </div>
                        <span
                          className={`licensing-badge ${
                            lic.is_active
                              ? "licensing-badge--ok"
                              : "licensing-badge--error"
                          }`}
                        >
                          {lic.is_active ? "Активен" : "Неактивен"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <Container justify="end" style={{ marginTop: 8 }}>
                <Button
                  variant="primary"
                  disabled={!selectedPin || saving || deleting}
                  onClick={store.assignSelectedLicence}
                >
                  {saving ? "Назначение…" : "Назначить ключ"}
                </Button>
              </Container>
            </div>
          </>
        ) : null}
      </Container>
    </SideDrawer>
  );
});
