import React from "react";
import { observer } from "mobx-react-lite";
import {
  Button,
  Container,
  Input,
  RadioBtn,
  SideDrawer,
  SideDrawerCloseButton,
  Text,
  Toggle,
} from "@dmc/ui";
import equipmentStore from "../../stores/EquipmentStore";
import {
  CONTROLLER_PARAM_FIELDS,
  CONTROLLER_TYPES,
  DEVICE_TYPES,
  DEVICE_TYPE_MAP,
  PRINTER_MODELS,
  SCALE_MODELS,
} from "../../constants/devices";
import { TrashIcon } from "../icons/Icons";

export const DeviceFormDrawer = observer(() => {
  const store = equipmentStore;
  const {
    drawerOpen,
    drawerMode,
    drawerDeviceType,
    drawerDeviceId,
    drawerLoading,
    form,
    formErrors,
    drawerError,
    saving,
    deleting,
  } = store;

  const typeMeta = DEVICE_TYPE_MAP[drawerDeviceType];
  const title =
    drawerMode === "create"
      ? `Новое устройство: ${typeMeta?.label ?? ""}`
      : `${typeMeta?.label ?? "Устройство"} #${drawerDeviceId ?? ""}`;

  const typeChips = DEVICE_TYPES.map((t) => ({
    name: t.label,
    active: drawerDeviceType === t.type,
    action: () => store.setCreateDeviceType(t.type),
  }));

  const scaleTypeCode = Number(form.type ?? 0);
  const showScaleSql = drawerDeviceType === "scale" && scaleTypeCode === 1;

  return (
    <SideDrawer
      open={drawerOpen}
      onClose={store.closeDrawer}
      title={title}
      titleId="device-drawer-title"
      // w={560}
      toolbar={<SideDrawerCloseButton onClick={store.closeDrawer} />}
      footer={
        <Container justify="between" align="center" gap={8}>
          <div>
            {drawerMode === "edit" && drawerDeviceId != null && (
              <Button
                variant="error"
                aria-label={deleting ? "Удаление…" : "Удалить"}
                title={deleting ? "Удаление…" : "Удалить"}
                style={{ minWidth: 38, padding: "0 10px" }}
                disabled={saving || deleting || drawerLoading}
                onClick={() =>
                  store.requestDeleteSingle(
                    drawerDeviceType,
                    drawerDeviceId,
                    form.name,
                  )
                }
              >
                <TrashIcon />
              </Button>
            )}
          </div>
          <Container w="auto" gap={8}>
            <Button
              variant="outline"
              disabled={saving || deleting}
              onClick={store.closeDrawer}
            >
              Отмена
            </Button>
            <Button
              variant="primary"
              disabled={saving || deleting || drawerLoading}
              onClick={store.saveDrawerDevice}
            >
              {saving ? "Сохранение…" : "Сохранить"}
            </Button>
          </Container>
        </Container>
      }
    >
      <Container direction="col" >
        {drawerMode === "create" && (
          <div className="equipment-field-group">
            <span className="equipment-field-label">Тип устройства</span>
            <RadioBtn items={typeChips} />
          </div>
        )}

        {drawerError && (
          <div className="equipment-error-banner" role="alert">
            {drawerError}
          </div>
        )}

        {drawerLoading ? (
          <Text variant="p">Загрузка карточки…</Text>
        ) : (
          <>
            <Input
              label="Наименование"
              value={form.name ?? ""}
              onChange={(e) => store.setFormField("name", e.target.value)}
              error={Boolean(formErrors.name)}
              msg={formErrors.name}
              placeholder="Введите наименование"
            />

            {drawerDeviceType === "camera" && (
              <>
                <Input
                  label="IP-адрес (или IP1;IP2)"
                  value={form.host ?? ""}
                  onChange={(e) => store.setFormField("host", e.target.value)}
                  error={Boolean(formErrors.host)}
                  msg={formErrors.host}
                  placeholder="192.168.1.10"
                />
                <Input
                  type="number"
                  label="TCP-порт (по умолчанию 23)"
                  min={1}
                  max={65535}
                  value={form.port ?? 23}
                  onChange={(e) => store.setFormField("port", e.target.value)}
                  error={Boolean(formErrors.port)}
                  msg={formErrors.port}
                />
                <Toggle
                  label="Использовать HikRobot SDK"
                  active={Boolean(form.use_hikrobot_sdk)}
                  onChange={(val) =>
                    store.setFormField("use_hikrobot_sdk", val)
                  }
                />
              </>
            )}

            {drawerDeviceType === "printer" && (
              <>
                <div className="equipment-field-group">
                  <label
                    className="equipment-field-label"
                    htmlFor="printer-model"
                  >
                    Модель / драйвер
                  </label>
                  <select
                    id="printer-model"
                    className="equipment-select"
                    value={Number(form.type ?? 0)}
                    onChange={(e) =>
                      store.setFormField("type", Number(e.target.value))
                    }
                  >
                    {PRINTER_MODELS.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.code} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Адрес (IP, IP:port или IP+IP)"
                  value={form.host ?? ""}
                  onChange={(e) => store.setFormField("host", e.target.value)}
                  error={Boolean(formErrors.host)}
                  msg={formErrors.host}
                  placeholder="192.168.1.20"
                />

                <div className="equipment-grid-2">
                  <Input
                    type="number"
                    label="TCP-порт"
                    min={1}
                    max={65535}
                    value={form.port ?? 9100}
                    onChange={(e) => store.setFormField("port", e.target.value)}
                    error={Boolean(formErrors.port)}
                    msg={formErrors.port}
                  />
                  <Input
                    type="number"
                    label="DPI"
                    min={0}
                    value={form.dpi ?? 300}
                    onChange={(e) => store.setFormField("dpi", e.target.value)}
                  />
                  <Input
                    type="number"
                    label="Буфер заданий (buffer)"
                    min={0}
                    value={form.buffer ?? 0}
                    onChange={(e) =>
                      store.setFormField("buffer", e.target.value)
                    }
                  />
                  <Input
                    type="number"
                    label="Предварительный буфер (preprint_buffer)"
                    min={0}
                    value={form.preprint_buffer ?? 0}
                    onChange={(e) =>
                      store.setFormField("preprint_buffer", e.target.value)
                    }
                  />
                </div>
              </>
            )}

            {drawerDeviceType === "scale" && (
              <>
                <div className="equipment-field-group">
                  <label
                    className="equipment-field-label"
                    htmlFor="scale-model"
                  >
                    Модель весов
                  </label>
                  <select
                    id="scale-model"
                    className="equipment-select"
                    value={scaleTypeCode}
                    onChange={(e) =>
                      store.handleScaleTypeChange(e.target.value)
                    }
                  >
                    {SCALE_MODELS.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.code} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="equipment-grid-2">
                  <Input
                    label="IP-адрес (host)"
                    value={form.host ?? ""}
                    onChange={(e) => store.setFormField("host", e.target.value)}
                    error={Boolean(formErrors.host)}
                    msg={formErrors.host}
                    placeholder="Необязательно для COM"
                  />
                  <Input
                    label="Порт (COMn / tty… / TCP)"
                    value={form.port ?? ""}
                    onChange={(e) => store.setFormField("port", e.target.value)}
                    error={Boolean(formErrors.port)}
                    msg={formErrors.port}
                    placeholder={
                      scaleTypeCode === 1 || scaleTypeCode === 6
                        ? "21053"
                        : "COM1"
                    }
                  />
                </div>

                <Input
                  label="Имя линии Brain2 (brain2_line_name)"
                  value={form.brain2_line_name ?? ""}
                  onChange={(e) =>
                    store.setFormField("brain2_line_name", e.target.value)
                  }
                />

                {showScaleSql && (
                  <>
                    <Text variant="subt">
                      Настройки SQL и этикеток (Чеквейр)
                    </Text>
                    <div className="equipment-grid-2">
                      <Input
                        label="SQL-хост"
                        value={form.sql_host ?? ""}
                        onChange={(e) =>
                          store.setFormField("sql_host", e.target.value)
                        }
                        error={Boolean(formErrors.sql_host)}
                        msg={formErrors.sql_host}
                      />
                      <Input
                        type="number"
                        label="SQL-порт"
                        min={1}
                        max={65535}
                        value={form.sql_port ?? ""}
                        onChange={(e) =>
                          store.setFormField("sql_port", e.target.value)
                        }
                        error={Boolean(formErrors.sql_port)}
                        msg={formErrors.sql_port}
                      />
                      <Input
                        label="База данных (sql_db)"
                        value={form.sql_db ?? ""}
                        onChange={(e) =>
                          store.setFormField("sql_db", e.target.value)
                        }
                      />
                      <Input
                        label="Пользователь (sql_user)"
                        value={form.sql_user ?? ""}
                        onChange={(e) =>
                          store.setFormField("sql_user", e.target.value)
                        }
                      />
                      <Input
                        label="Пароль (sql_pass)"
                        value={form.sql_pass ?? ""}
                        onChange={(e) =>
                          store.setFormField("sql_pass", e.target.value)
                        }
                      />
                      <Input
                        type="number"
                        label="ID шаблона единицы"
                        min={0}
                        value={form.unit_template_id ?? ""}
                        onChange={(e) =>
                          store.setFormField("unit_template_id", e.target.value)
                        }
                      />
                      <Input
                        type="number"
                        label="ID группового шаблона"
                        min={0}
                        value={form.pack_template_id ?? ""}
                        onChange={(e) =>
                          store.setFormField("pack_template_id", e.target.value)
                        }
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {drawerDeviceType === "controller" && (
              <>
                <div className="equipment-field-group">
                  <label
                    className="equipment-field-label"
                    htmlFor="controller-protocol"
                  >
                    Протокол (type)
                  </label>
                  <select
                    id="controller-protocol"
                    className="equipment-select"
                    value={form.type ?? "DELTA"}
                    onChange={(e) => store.setFormField("type", e.target.value)}
                  >
                    {CONTROLLER_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="equipment-grid-2">
                  <Input
                    label="Порт / адрес (COMn или IP:port)"
                    value={form.port ?? ""}
                    onChange={(e) => store.setFormField("port", e.target.value)}
                    error={Boolean(formErrors.port)}
                    msg={formErrors.port}
                    placeholder="COM1 или 192.168.1.50:502"
                  />
                  <Input
                    type="number"
                    label="Slave ID Modbus"
                    min={0}
                    value={form.slave_id ?? 1}
                    onChange={(e) =>
                      store.setFormField("slave_id", e.target.value)
                    }
                    error={Boolean(formErrors.slave_id)}
                    msg={formErrors.slave_id}
                  />
                </div>

                <Container gap={12}>
                  <Toggle
                    label="Очередь команд (use_queue)"
                    active={Boolean(form.use_queue)}
                    onChange={(val) => store.setFormField("use_queue", val)}
                  />
                  <Toggle
                    label="Один датчик (use_single_sensor)"
                    active={Boolean(form.use_single_sensor)}
                    onChange={(val) =>
                      store.setFormField("use_single_sensor", val)
                    }
                  />
                  <Toggle
                    label="Тактирование от энкодера (using_encoder)"
                    active={Boolean(form.using_encoder)}
                    onChange={(val) => store.setFormField("using_encoder", val)}
                  />
                </Container>

                <Text variant="subt">Параметры такта и отбраковки</Text>
                <div className="equipment-grid-2">
                  {CONTROLLER_PARAM_FIELDS.map((field) => (
                    <Input
                      key={field.key}
                      type="number"
                      min={0}
                      label={field.label}
                      value={form[field.key] ?? field.defaultValue}
                      onChange={(e) =>
                        store.setFormField(field.key, e.target.value)
                      }
                      error={Boolean(formErrors[field.key])}
                      msg={formErrors[field.key]}
                    />
                  ))}
                </div>
              </>
            )}

            {drawerDeviceType === "divider" && (
              <div className="equipment-grid-2">
                <Input
                  label="Порт / адрес (COMn или host:port)"
                  value={form.port ?? ":502"}
                  onChange={(e) => store.setFormField("port", e.target.value)}
                  error={Boolean(formErrors.port)}
                  msg={formErrors.port}
                  placeholder=":502"
                />
                <Input
                  type="number"
                  min={0}
                  label="Задержка срабатывания, мс"
                  value={form.delay ?? 0}
                  onChange={(e) => store.setFormField("delay", e.target.value)}
                  error={Boolean(formErrors.delay)}
                  msg={formErrors.delay}
                />
              </div>
            )}
          </>
        )}
      </Container>
    </SideDrawer>
  );
});
