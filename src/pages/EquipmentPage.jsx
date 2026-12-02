import React, { useEffect } from "react";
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
import equipmentStore from "../stores/EquipmentStore";
import { DEVICE_TYPES, DEVICE_TYPE_MAP } from "../constants/devices";
import { DeviceFormDrawer } from "../components/drawer/DeviceFormDrawer";
import { ConfirmDeleteModal } from "../components/modal/ConfirmDeleteModal";
import { TrashIcon } from "../components/icons/Icons";

export const EquipmentPage = observer(() => {
  const store = equipmentStore;

  useEffect(() => {
    store.loadDevices();
  }, [store]);

  const filterItems = [
    {
      name: "Все",
      active: store.selectedTypes.length === 0,
      action: () => store.toggleTypeFilter("all"),
    },
    ...DEVICE_TYPES.map((t) => ({
      name: t.pluralLabel,
      active: store.selectedTypes.includes(t.type),
      action: () => store.toggleTypeFilter(t.type),
    })),
  ];

  const allSelected =
    store.devices.length > 0 &&
    store.selectedRowKeys.length === store.devices.length;

  const isInitialLoading = store.loading && !store.hasLoadedOnce;

  return (
    <>
      <Container justify="between" align="center" gap={12}>
        <Container w="auto" direction="col" gap={4}>
          <Text variant="title">Оборудование</Text>
          <Text variant="subt">
            Справочник физических устройств линии ({store.devices.length})
          </Text>
        </Container>

        <Container w="auto" align="center" gap={10}>
          <ThemeSelect />
          {store.selectedRowKeys.length > 0 && (
            <Button
              variant="error"
              aria-label={`Удалить выбранные (${store.selectedRowKeys.length})`}
              title={`Удалить выбранные (${store.selectedRowKeys.length})`}
              style={{ minWidth: 38, padding: "0 10px" }}
              disabled={store.deleting}
              onClick={store.requestDeleteSelected}
            >
              <TrashIcon />
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => store.openCreateDrawer("camera")}
          >
            + Добавить устройство
          </Button>
        </Container>
      </Container>

      <Box>
        <Container justify="between" align="center" gap={12}>
          <div style={{ minWidth: 260, flex: "1 1 300px", maxWidth: 420 }}>
            <Input
              placeholder="Поиск по наименованию…"
              aria-label="Поиск оборудования по наименованию"
              value={store.searchQuery}
              onChange={(e) => store.setSearchQuery(e.target.value)}
            />
          </div>
          <div
            className="equipment-filter-chips"
            onClick={(e) => {
              if (e.target instanceof HTMLElement) {
                e.target.blur();
              }
            }}
          >
            <RadioBtn items={filterItems} />
          </div>
        </Container>

        {store.error && (
          <div className="equipment-error-banner" role="alert">
            {store.error}
          </div>
        )}

        {isInitialLoading ? (
          <Text variant="p">Загрузка списка оборудования…</Text>
        ) : !store.loading && store.devices.length === 0 ? (
          <Text variant="p">Устройства не найдены</Text>
        ) : store.devices.length > 0 ? (
          <div className="equipment-table-wrap">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input
                      type="checkbox"
                      aria-label="Выбрать все устройства"
                      checked={allSelected}
                      onChange={() => store.toggleSelectAll()}
                    />
                  </th>
                  <th>Тип</th>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Наименование</th>
                  <th>Адрес (host)</th>
                  <th>Порт</th>
                </tr>
              </thead>
              <tbody>
                {store.devices.map((device) => {
                  const rowKey = store.getRowKey(device);
                  const checked = store.isRowSelected(device);
                  const typeMeta = DEVICE_TYPE_MAP[device.device_type];

                  return (
                    <tr
                      key={rowKey}
                      onClick={() => store.openEditDrawer(device)}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Выбрать ${device.name}`}
                          checked={checked}
                          onChange={() => store.toggleRowSelection(device)}
                        />
                      </td>
                      <td>{typeMeta?.label ?? device.device_type}</td>
                      <td>{device.id}</td>
                      <td>{device.name}</td>
                      <td>{device.host ?? "—"}</td>
                      <td>{device.port ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </Box>

      <DeviceFormDrawer />
      <ConfirmDeleteModal />
    </>
  );
});
