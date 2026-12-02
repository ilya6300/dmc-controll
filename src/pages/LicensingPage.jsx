import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import {
  Box,
  Button,
  Container,
  Input,
  Text,
  ThemeSelect,
} from "@dmc/ui";
import licensingStore from "../stores/LicensingStore";
import { formatDateTime, hasActiveClientLicence } from "../utils/licensing";
import { ClientCardDrawer } from "../components/drawer/ClientCardDrawer";
import { ConfirmClientDeleteModal } from "../components/modal/ConfirmClientDeleteModal";
import { ExternalLinkIcon, TrashIcon } from "../components/icons/Icons";

function getSubscriptionBadgeLabel(tone) {
  switch (tone) {
    case "ok":
      return "Активна";
    case "warn":
      return "Истекает";
    case "error":
      return "Неактивна";
    default:
      return "Недоступно";
  }
}

export const LicensingPage = observer(() => {
  const store = licensingStore;

  useEffect(() => {
    store.loadAll();
  }, [store]);

  const clients = store.mergedClients;
  const allSelected =
    clients.length > 0 && store.selectedClientIds.length === clients.length;
  const isInitialClientsLoading = store.loading && !store.hasLoadedOnce;

  const { tone: subTone, text: subText } = store.subscriptionStatus;

  return (
    <>
      <Container justify="between" align="center" gap={12}>
        <Container w="auto" direction="col" gap={4}>
          <Text variant="title">Лицензирование</Text>
          <Text variant="subt">Клиенты DMC ({clients.length})</Text>
        </Container>

        <Container w="auto" align="center" gap={10}>
          <ThemeSelect />
          {store.selectedClientIds.length > 0 && (
            <Button
              variant="error"
              aria-label={`Удалить выбранные (${store.selectedClientIds.length})`}
              title={`Удалить выбранные (${store.selectedClientIds.length})`}
              style={{ minWidth: 38, padding: "0 10px" }}
              disabled={store.deleting}
              onClick={store.requestDeleteSelected}
            >
              <TrashIcon />
            </Button>
          )}
          <Button
            variant="outline"
            disabled={store.loading || store.licencesLoading}
            onClick={store.loadAll}
          >
            Обновить
          </Button>
        </Container>
      </Container>

      <div className="licensing-info-card">
        <Container w="auto" direction="col" gap={6}>
          <div className="licensing-status-row">
            <span className={`licensing-badge licensing-badge--${subTone}`}>
              {getSubscriptionBadgeLabel(subTone)}
            </span>
            <Text variant="p">{subText}</Text>
          </div>
          {store.orgLicCount !== null && store.orgLicCount !== undefined && (
            <Text variant="subt">
              Лимит организаций «Честного знака» по лицензии MACT:{" "}
              {store.orgLicCount}
            </Text>
          )}
        </Container>

        <div>
          {store.personalAccountUrl ? (
            <a
              href={store.personalAccountUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="dmc-ui-button licensing-external-link"
              data-dmc-variant="outline"
              data-dmc-size="m"
            >
              <ExternalLinkIcon />
              <span>Личный кабинет MACT</span>
            </a>
          ) : (
            <Text variant="subt">Ссылка в личный кабинет недоступна</Text>
          )}
        </div>
      </div>

      <Box>
        <Container justify="between" align="center" gap={12}>
          <div style={{ minWidth: 260, flex: "1 1 300px", maxWidth: 420 }}>
            <Input
              placeholder="Поиск по имени или ID…"
              aria-label="Поиск клиентов по имени или ID"
              value={store.searchQuery}
              onChange={(e) => store.setSearchQuery(e.target.value)}
            />
          </div>
        </Container>

        {store.error && (
          <div className="equipment-error-banner" role="alert">
            {store.error}
          </div>
        )}

        {isInitialClientsLoading ? (
          <Text variant="p">Загрузка списка клиентов DMC…</Text>
        ) : !store.loading && clients.length === 0 ? (
          <Text variant="p">Клиенты DMC не найдены</Text>
        ) : clients.length > 0 ? (
          <div className="equipment-table-wrap">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input
                      type="checkbox"
                      aria-label="Выбрать всех клиентов"
                      checked={allSelected}
                      onChange={() => store.toggleSelectAllClients()}
                    />
                  </th>
                  <th>ID</th>
                  <th>Имя</th>
                  <th>Тип</th>
                  <th>Версия</th>
                  <th>Последняя сессия</th>
                  <th>Лицензии</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  const checked = store.isClientSelected(client.id);
                  const isActive = hasActiveClientLicence(client);

                  return (
                    <tr
                      key={client.id}
                      onClick={() => store.openClientDrawer(client)}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Выбрать ${client.name || client.id}`}
                          checked={checked}
                          onChange={() =>
                            store.toggleClientSelection(client.id)
                          }
                        />
                      </td>
                      <td>{client.id}</td>
                      <td>{client.name || "—"}</td>
                      <td>{client.type || "—"}</td>
                      <td>{client.version || "—"}</td>
                      <td>{formatDateTime(client.last_session)}</td>
                      <td>
                        <span
                          className={`products-status-text ${
                            isActive
                              ? "products-status-text--ok"
                              : "products-status-text--muted"
                          }`}
                        >
                          {isActive ? "Активна" : "Нет лицензии"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </Box>

      <ClientCardDrawer />
      <ConfirmClientDeleteModal />
    </>
  );
});

