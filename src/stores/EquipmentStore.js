import { makeAutoObservable, runInAction } from "mobx";
import {
  createDevice,
  deleteDevicesByType,
  fetchDeviceById,
  fetchDevices,
  updateDevice,
} from "../api/devices";
import { createDefaultDevice } from "../constants/devices";
import { validateAndPrepareDevice } from "../utils/deviceValidation";

class EquipmentStore {
  devices = [];
  loading = false;
  hasLoadedOnce = false;
  saving = false;
  deleting = false;
  error = null;

  deleteConfirm = null; // null | { mode: "single", deviceType, id, name } | { mode: "bulk", count }

  searchQuery = "";
  selectedTypes = []; // empty = all types
  selectedRowKeys = []; // `${device_type}:${id}`

  drawerOpen = false;
  drawerMode = "create"; // "create" | "edit"
  drawerDeviceType = "camera";
  drawerDeviceId = null;
  drawerLoading = false;
  form = createDefaultDevice("camera");
  formErrors = {};
  drawerError = null;

  _searchTimer = null;
  _loadRequestId = 0;

  constructor() {
    makeAutoObservable(this, {
      _searchTimer: false,
      _loadRequestId: false,
    });
  }

  getRowKey(device) {
    return `${device.device_type}:${device.id}`;
  }

  isRowSelected(device) {
    return this.selectedRowKeys.includes(this.getRowKey(device));
  }

  toggleRowSelection(device) {
    const key = this.getRowKey(device);
    if (this.selectedRowKeys.includes(key)) {
      this.selectedRowKeys = this.selectedRowKeys.filter((k) => k !== key);
    } else {
      this.selectedRowKeys = [...this.selectedRowKeys, key];
    }
  }

  toggleSelectAll() {
    if (
      this.devices.length > 0 &&
      this.selectedRowKeys.length === this.devices.length
    ) {
      this.selectedRowKeys = [];
    } else {
      this.selectedRowKeys = this.devices.map((d) => this.getRowKey(d));
    }
  }

  setSearchQuery = (value) => {
    this.searchQuery = value;
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this._searchTimer = setTimeout(() => {
      this.loadDevices();
    }, 300);
  };

  toggleTypeFilter = (type) => {
    if (type === "all") {
      this.selectedTypes = [];
    } else if (this.selectedTypes.includes(type)) {
      this.selectedTypes = this.selectedTypes.filter((t) => t !== type);
    } else {
      this.selectedTypes = [...this.selectedTypes, type];
    }
    this.loadDevices();
  };

  loadDevices = async () => {
    const requestId = ++this._loadRequestId;
    this.loading = true;
    this.error = null;
    try {
      const items = await fetchDevices({
        q: this.searchQuery,
        types: this.selectedTypes,
      });
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.devices = items;
        this.hasLoadedOnce = true;
        const validKeys = new Set(items.map((d) => this.getRowKey(d)));
        this.selectedRowKeys = this.selectedRowKeys.filter((k) =>
          validKeys.has(k),
        );
      });
    } catch (err) {
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.hasLoadedOnce = true;
        this.error = err.message || "Не удалось загрузить список оборудования";
      });
    } finally {
      if (requestId === this._loadRequestId) {
        runInAction(() => {
          this.loading = false;
        });
      }
    }
  };

  openCreateDrawer = (deviceType = "camera") => {
    this.drawerOpen = true;
    this.drawerMode = "create";
    this.drawerDeviceType = deviceType;
    this.drawerDeviceId = null;
    this.drawerLoading = false;
    this.form = createDefaultDevice(deviceType);
    this.formErrors = {};
    this.drawerError = null;
  };

  setCreateDeviceType = (deviceType) => {
    if (this.drawerMode !== "create") return;
    this.drawerDeviceType = deviceType;
    this.form = createDefaultDevice(deviceType);
    this.formErrors = {};
    this.drawerError = null;
  };

  openEditDrawer = async (device) => {
    this.drawerOpen = true;
    this.drawerMode = "edit";
    this.drawerDeviceType = device.device_type;
    this.drawerDeviceId = device.id;
    this.drawerLoading = true;
    this.formErrors = {};
    this.drawerError = null;

    try {
      const data = await fetchDeviceById(device.device_type, device.id);
      runInAction(() => {
        const defaults = createDefaultDevice(device.device_type);
        const merged = { ...defaults, ...(data || {}) };
        // Приводим null к пустым строкам для текстовых инпутов
        if (merged.host === null || merged.host === undefined) merged.host = "";
        if (device.device_type === "scale") {
          [
            "sql_host",
            "sql_port",
            "sql_db",
            "sql_user",
            "sql_pass",
            "unit_template_id",
            "pack_template_id",
            "brain2_line_name",
          ].forEach((k) => {
            if (merged[k] === null || merged[k] === undefined) merged[k] = "";
          });
        }
        this.form = merged;
      });
    } catch (err) {
      runInAction(() => {
        this.drawerError =
          err.message || "Не удалось загрузить карточку устройства";
      });
    } finally {
      runInAction(() => {
        this.drawerLoading = false;
      });
    }
  };

  closeDrawer = () => {
    this.drawerOpen = false;
    this.formErrors = {};
    this.drawerError = null;
  };

  setFormField = (field, value) => {
    this.form = {
      ...this.form,
      [field]: value,
    };
    if (this.formErrors[field]) {
      const next = { ...this.formErrors };
      delete next[field];
      this.formErrors = next;
    }
  };

  handleScaleTypeChange = (nextType) => {
    const typeNum = Number(nextType);
    const currentPort = String(this.form.port ?? "").trim();
    let nextPort = currentPort;

    if (typeNum === 1 || typeNum === 6) {
      if (!currentPort || /^COM\d+$/i.test(currentPort)) {
        nextPort = "21053";
      }
    } else if (typeNum !== 5) {
      if (!currentPort || currentPort === "21053") {
        nextPort = "COM1";
      }
    }

    this.form = {
      ...this.form,
      type: typeNum,
      port: nextPort,
    };
    this.formErrors = {};
  };

  saveDrawerDevice = async () => {
    const { errors, payload } = validateAndPrepareDevice(
      this.drawerDeviceType,
      this.form,
    );
    if (Object.keys(errors).length > 0) {
      this.formErrors = errors;
      return false;
    }

    this.saving = true;
    this.drawerError = null;
    try {
      if (this.drawerMode === "create") {
        await createDevice(this.drawerDeviceType, payload);
      } else {
        await updateDevice(this.drawerDeviceType, this.drawerDeviceId, payload);
      }
      runInAction(() => {
        this.drawerOpen = false;
      });
      await this.loadDevices();
      return true;
    } catch (err) {
      runInAction(() => {
        this.drawerError = err.message || "Не удалось сохранить устройство";
      });
      return false;
    } finally {
      runInAction(() => {
        this.saving = false;
      });
    }
  };

  requestDeleteSingle = (deviceType, id, name = "") => {
    this.deleteConfirm = {
      mode: "single",
      deviceType,
      id,
      name: String(name || "").trim(),
    };
  };

  requestDeleteSelected = () => {
    if (this.selectedRowKeys.length === 0) return;
    this.deleteConfirm = {
      mode: "bulk",
      count: this.selectedRowKeys.length,
    };
  };

  cancelDelete = () => {
    if (this.deleting) return;
    this.deleteConfirm = null;
  };

  confirmDelete = async () => {
    const pending = this.deleteConfirm;
    if (!pending) return;

    let ok = false;
    if (pending.mode === "single") {
      ok = await this.deleteSingleDevice(pending.deviceType, pending.id);
    } else if (pending.mode === "bulk") {
      ok = await this.deleteSelectedDevices();
    }

    if (ok) {
      runInAction(() => {
        this.deleteConfirm = null;
      });
    }
  };

  deleteSingleDevice = async (deviceType, id) => {
    this.deleting = true;
    this.error = null;
    this.drawerError = null;
    try {
      await deleteDevicesByType(deviceType, [id]);
      runInAction(() => {
        if (
          this.drawerOpen &&
          this.drawerMode === "edit" &&
          this.drawerDeviceType === deviceType &&
          this.drawerDeviceId === id
        ) {
          this.drawerOpen = false;
        }
      });
      await this.loadDevices();
      return true;
    } catch (err) {
      const msg = err.message || "Не удалось удалить устройство";
      runInAction(() => {
        if (this.drawerOpen) {
          this.drawerError = msg;
        } else {
          this.error = msg;
        }
      });
      return false;
    } finally {
      runInAction(() => {
        this.deleting = false;
      });
    }
  };

  deleteSelectedDevices = async () => {
    if (this.selectedRowKeys.length === 0) return false;
    this.deleting = true;
    this.error = null;
    try {
      const grouped = new Map();
      this.selectedRowKeys.forEach((key) => {
        const [type, idStr] = key.split(":");
        const id = Number(idStr);
        if (!grouped.has(type)) grouped.set(type, []);
        grouped.get(type).push(id);
      });

      for (const [type, ids] of grouped.entries()) {
        await deleteDevicesByType(type, ids);
      }

      runInAction(() => {
        this.selectedRowKeys = [];
      });
      await this.loadDevices();
      return true;
    } catch (err) {
      runInAction(() => {
        this.error = err.message || "Не удалось удалить выбранные устройства";
      });
      return false;
    } finally {
      runInAction(() => {
        this.deleting = false;
      });
    }
  };
}

export default new EquipmentStore();
