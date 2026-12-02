import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { Button, Container, Text, Toggle } from "@dmc/ui";
import equipmentStore from "../../stores/EquipmentStore";
import { DEVICE_TYPE_MAP } from "../../constants/devices";
import { TrashIcon } from "../icons/Icons";

export const ConfirmDeleteModal = observer(() => {
  const store = equipmentStore;
  const { deleteConfirm, deleting, error, drawerError } = store;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(false);
  }, [deleteConfirm]);

  useEffect(() => {
    if (!deleteConfirm) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !store.deleting) {
        store.cancelDelete();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteConfirm, store]);

  if (!deleteConfirm) return null;

  const isSingle = deleteConfirm.mode === "single";
  const typeLabel = isSingle
    ? DEVICE_TYPE_MAP[deleteConfirm.deviceType]?.label?.toLowerCase() ??
      "устройство"
    : "";
  const targetName = isSingle
    ? deleteConfirm.name || `#${deleteConfirm.id}`
    : "";

  const message = isSingle
    ? `Вы действительно хотите удалить ${typeLabel} «${targetName}»?`
    : `Вы действительно хотите удалить выбранные устройства (${deleteConfirm.count} шт.)?`;

  const modalError = store.drawerOpen ? drawerError : error;

  return (
    <div
      className="equipment-modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!deleting) store.cancelDelete();
      }}
    >
      <div
        className="equipment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        onClick={(e) => e.stopPropagation()}
      >
        <Text variant="title" id="confirm-delete-title">
          Подтверждение удаления
        </Text>

        <Text variant="p">{message}</Text>

        {modalError && (
          <div className="equipment-error-banner" role="alert">
            {modalError}
          </div>
        )}

        <div className="equipment-confirm-permission">
          <Toggle
            label="Разрешить удаление"
            active={allowed}
            onChange={(val) => setAllowed(Boolean(val))}
          />
        </div>

        <Container justify="end" gap={8}>
          <Button
            variant="outline"
            disabled={deleting}
            onClick={store.cancelDelete}
          >
            Отмена
          </Button>
          <Button
            variant="error"
            aria-label={deleting ? "Удаление…" : "Удалить"}
            title={deleting ? "Удаление…" : "Удалить"}
            style={{ minWidth: 38, padding: "0 10px" }}
            disabled={!allowed || deleting}
            onClick={store.confirmDelete}
          >
            <TrashIcon />
          </Button>
        </Container>
      </div>
    </div>
  );
});
