import { makeAutoObservable, runInAction } from "mobx";
import {
  deleteClients,
  fetchClientById,
  fetchClients,
  fetchLicenceSnapshot,
  fetchPersonalAccountUrl,
  fetchRegisteredClients,
  fetchSubscription,
  registerClientLicence,
  unregisterClientLicence,
} from "../api/licensing";
import {
  filterAvailableLicences,
  formatSubscriptionStatus,
  mergeClientsWithRegistered,
} from "../utils/licensing";

class LicensingStore {
  clients = [];
  registeredClients = [];
  usedLicences = [];
  availableLicencesRaw = [];
  orgLicCount = null;
  subscription = null;
  personalAccountUrl = null;

  loading = false;
  hasLoadedOnce = false;
  licencesLoading = false;
  saving = false;
  deleting = false;
  error = null;
  licencesError = null;

  activeTab = "clients"; // "clients" | "licences"
  searchQuery = "";
  availablePinSearch = "";
  usedPinSearch = "";

  selectedClientIds = [];
  deleteConfirm = null; // null | { mode: "single", id, name } | { mode: "bulk", count }

  drawerOpen = false;
  drawerClient = null;
  drawerLoading = false;
  drawerError = null;
  drawerPinSearch = "";
  selectedPin = "";

  _searchTimer = null;
  _loadRequestId = 0;
  _drawerRequestId = 0;

  constructor() {
    makeAutoObservable(this, {
      _searchTimer: false,
      _loadRequestId: false,
      _drawerRequestId: false,
    });
  }

  get mergedClients() {
    return mergeClientsWithRegistered(this.clients, this.registeredClients);
  }

  get availableLicences() {
    return filterAvailableLicences(
      this.availableLicencesRaw,
      this.registeredClients,
    );
  }

  get searchedAvailableLicences() {
    const q = this.availablePinSearch.trim().toLowerCase();
    if (!q) return this.availableLicences;
    return this.availableLicences.filter((item) =>
      String(item.pin ?? "").toLowerCase().includes(q),
    );
  }

  get drawerAvailableLicences() {
    const q = this.drawerPinSearch.trim().toLowerCase();
    if (!q) return this.availableLicences;
    return this.availableLicences.filter((item) =>
      String(item.pin ?? "").toLowerCase().includes(q),
    );
  }

  get searchedUsedLicences() {
    const q = this.usedPinSearch.trim().toLowerCase();
    if (!q) return this.usedLicences;
    return this.usedLicences.filter((item) =>
      String(item.pin ?? "").toLowerCase().includes(q),
    );
  }

  get subscriptionStatus() {
    return formatSubscriptionStatus(this.subscription);
  }

  setActiveTab = (tab) => {
    this.activeTab = tab;
  };

  setAvailablePinSearch = (value) => {
    this.availablePinSearch = value;
  };

  setUsedPinSearch = (value) => {
    this.usedPinSearch = value;
  };

  setDrawerPinSearch = (value) => {
    this.drawerPinSearch = value;
  };

  setSelectedPin = (pin) => {
    this.selectedPin = pin;
  };

  setSearchQuery = (value) => {
    this.searchQuery = value;
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this._searchTimer = setTimeout(() => {
      this.loadClientsAndRegistered();
    }, 300);
  };

  isClientSelected(id) {
    return this.selectedClientIds.includes(String(id));
  }

  toggleClientSelection(id) {
    const key = String(id);
    if (this.selectedClientIds.includes(key)) {
      this.selectedClientIds = this.selectedClientIds.filter((k) => k !== key);
    } else {
      this.selectedClientIds = [...this.selectedClientIds, key];
    }
  }

  toggleSelectAllClients() {
    if (
      this.clients.length > 0 &&
      this.selectedClientIds.length === this.clients.length
    ) {
      this.selectedClientIds = [];
    } else {
      this.selectedClientIds = this.clients.map((c) => String(c.id));
    }
  }

  loadAll = async () => {
    await Promise.all([
      this.loadClientsAndRegistered(),
      this.loadLicencesSnapshot(),
      this.loadSubscriptionAndAccount(),
    ]);
  };

  loadClientsAndRegistered = async () => {
    const requestId = ++this._loadRequestId;
    this.loading = true;
    this.error = null;
    try {
      const [clients, registered] = await Promise.all([
        fetchClients({ q: this.searchQuery }),
        fetchRegisteredClients(),
      ]);
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.clients = clients;
        this.registeredClients = registered;
        const validIds = new Set(clients.map((c) => String(c.id)));
        this.selectedClientIds = this.selectedClientIds.filter((id) =>
          validIds.has(id),
        );
        this.loading = false;
        this.hasLoadedOnce = true;
      });
    } catch (err) {
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.error = err.message || "Не удалось загрузить список клиентов";
        this.loading = false;
        this.hasLoadedOnce = true;
      });
    }
  };

  loadLicencesSnapshot = async () => {
    this.licencesLoading = true;
    this.licencesError = null;
    try {
      const snapshot = await fetchLicenceSnapshot();
      runInAction(() => {
        this.usedLicences = snapshot.used;
        this.availableLicencesRaw = snapshot.available;
        this.orgLicCount = snapshot.org_lic_count;
        this.licencesLoading = false;
      });
    } catch (err) {
      runInAction(() => {
        this.licencesError =
          err.message || "Не удалось загрузить лицензии MACT";
        this.licencesLoading = false;
      });
    }
  };

  loadSubscriptionAndAccount = async () => {
    const [subRes, accRes] = await Promise.allSettled([
      fetchSubscription(),
      fetchPersonalAccountUrl(),
    ]);
    runInAction(() => {
      this.subscription = subRes.status === "fulfilled" ? subRes.value : null;
      this.personalAccountUrl =
        accRes.status === "fulfilled" ? accRes.value : null;
    });
  };

  openClientDrawer = async (client) => {
    const requestId = ++this._drawerRequestId;
    this.drawerOpen = true;
    this.drawerClient = client;
    this.drawerLoading = true;
    this.drawerError = null;
    this.drawerPinSearch = "";
    this.selectedPin = "";

    try {
      const fresh = await fetchClientById(client.id);
      if (requestId !== this._drawerRequestId || !this.drawerOpen) return;
      runInAction(() => {
        this.drawerClient = fresh || client;
        this.drawerLoading = false;
      });
    } catch (err) {
      if (requestId !== this._drawerRequestId || !this.drawerOpen) return;
      runInAction(() => {
        this.drawerError = err.message || "Не удалось загрузить данные клиента";
        this.drawerLoading = false;
      });
    }
  };

  closeDrawer = () => {
    if (this.saving || this.deleting) return;
    this._drawerRequestId += 1;
    this.drawerOpen = false;
    this.drawerClient = null;
    this.drawerLoading = false;
    this.drawerError = null;
    this.selectedPin = "";
  };

  assignSelectedLicence = async () => {
    if (!this.drawerClient || !this.selectedPin) return;
    const licence = this.availableLicences.find(
      (item) => item.pin === this.selectedPin,
    );
    if (!licence) {
      this.drawerError = "Выбранный ключ больше не доступен";
      return;
    }

    this.saving = true;
    this.drawerError = null;
    try {
      await registerClientLicence({
        clientId: this.drawerClient.id,
        licenceKey: licence.pin,
        validUntil: licence.valid_until,
      });
      await Promise.all([
        this.loadClientsAndRegistered(),
        this.loadLicencesSnapshot(),
      ]);
      runInAction(() => {
        this.saving = false;
        this.selectedPin = "";
      });
    } catch (err) {
      runInAction(() => {
        this.drawerError = err.message || "Не удалось назначить лицензию";
        this.saving = false;
      });
    }
  };

  unregisterCurrentLicence = async (clientId) => {
    this.saving = true;
    this.drawerError = null;
    try {
      await unregisterClientLicence(clientId);
      await Promise.all([
        this.loadClientsAndRegistered(),
        this.loadLicencesSnapshot(),
      ]);
      runInAction(() => {
        this.saving = false;
      });
    } catch (err) {
      runInAction(() => {
        this.drawerError = err.message || "Не удалось снять лицензию";
        this.saving = false;
      });
    }
  };

  requestDeleteSingle = (id, name) => {
    this.deleteConfirm = { mode: "single", id, name };
  };

  requestDeleteSelected = () => {
    if (this.selectedClientIds.length === 0) return;
    this.deleteConfirm = {
      mode: "bulk",
      count: this.selectedClientIds.length,
    };
  };

  cancelDelete = () => {
    if (this.deleting) return;
    this.deleteConfirm = null;
  };

  confirmDelete = async () => {
    if (!this.deleteConfirm) return;
    const confirm = this.deleteConfirm;
    const ids =
      confirm.mode === "single" ? [confirm.id] : [...this.selectedClientIds];

    this.deleting = true;
    this.error = null;
    this.drawerError = null;

    try {
      await deleteClients(ids);
      await Promise.all([
        this.loadClientsAndRegistered(),
        this.loadLicencesSnapshot(),
      ]);
      runInAction(() => {
        this.deleting = false;
        this.deleteConfirm = null;
        if (confirm.mode === "single") {
          this.selectedClientIds = this.selectedClientIds.filter(
            (id) => id !== String(confirm.id),
          );
          if (
            this.drawerOpen &&
            String(this.drawerClient?.id) === String(confirm.id)
          ) {
            this.drawerOpen = false;
            this.drawerClient = null;
          }
        } else {
          this.selectedClientIds = [];
        }
      });
    } catch (err) {
      runInAction(() => {
        const msg = err.message || "Не удалось удалить клиента";
        if (this.drawerOpen) {
          this.drawerError = msg;
        } else {
          this.error = msg;
        }
        this.deleting = false;
      });
    }
  };
}

const licensingStore = new LicensingStore();
export default licensingStore;
