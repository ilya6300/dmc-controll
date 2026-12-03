import { makeAutoObservable, runInAction } from "mobx";
import {
  createProduct,
  createProductAggregate,
  createProductArticle,
  createProductCert,
  createProductLicense,
  deleteProductAggregates,
  deleteProductArticle,
  deleteProductCerts,
  deleteProductLicenses,
  fetchCodeGeneratorsLookup,
  fetchCrptOrganizations,
  fetchFactoryNumbers,
  fetchPrintTemplatesLookup,
  fetchProductAggregates,
  fetchProductArticles,
  fetchProductByGtin,
  fetchProductCerts,
  fetchProductGroupsInfo,
  fetchProductLicenses,
  fetchProductsList,
  fetchSetContents,
  patchProductArchived,
  updateProduct,
  updateProductAggregate,
  updateProductArticle,
  updateProductCert,
  updateProductLicense,
} from "../api/products";
import {
  ARTICLE_OVERRIDE_FIELDS,
  createDefaultAggregateForm,
  createDefaultArticleForm,
  createDefaultCertForm,
  createDefaultControllerParamForm,
  createDefaultLicenseForm,
  createDefaultProductForm,
} from "../constants/products";
import {
  applyProductGroupChange,
  productApiToForm,
  switchContractRole,
  validateAndPrepareAggregates,
  validateAndPrepareArticles,
  validateAndPrepareCerts,
  validateAndPrepareControllerParams,
  validateAndPrepareLicenses,
  validateAndPrepareProductScalars,
} from "../utils/productValidation";

function generateOperationUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function extractCreatedId(res, preferredKeys = ["id"]) {
  if (typeof res === "number") return res;
  if (!res || typeof res !== "object") return null;
  for (const key of preferredKeys) {
    if (res[key] !== undefined && res[key] !== null) {
      return Number(res[key]);
    }
  }
  return null;
}

class ProductsStore {
  products = [];
  loading = false;
  hasLoadedOnce = false;
  saving = false;
  archivingGtin = null;
  error = null;

  // Фильтры списка
  searchQuery = "";
  archivedFilter = "all"; // "all" | "active" | "archived"
  selectedProductGroups = [];

  // Справочники
  productGroups = [];
  crptOrganizations = [];
  printTemplates = [];
  codeGenerators = [];
  factoryNumbers = [];
  referencesLoaded = false;

  // Карточка продукта (Drawer)
  drawerOpen = false;
  drawerMode = "create"; // "create" | "edit"
  drawerGtin = null;
  drawerLoading = false;
  drawerError = null;
  drawerNotice = null;
  activeDrawerTab = "main"; // "main" | "aggregates" | "controllers" | "certs" | "licenses" | "articles" | "set_contents"

  form = createDefaultProductForm();
  formErrors = {};

  // Вложенные коллекции карточки
  aggregates = [];
  deletedAggregateIds = [];
  aggregateSearch = "";

  controllerParams = [];

  certs = [];
  deletedCertIds = [];
  certSearch = "";

  licenses = [];
  deletedLicenseIds = [];
  licenseSearch = "";

  articles = [];
  deletedArticleIds = [];
  articleSearch = "";

  setContents = [];
  setContentSearch = "";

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

  get productGroupMap() {
    const map = {};
    this.productGroups.forEach((g) => {
      if (g && (g.id !== undefined || g.name !== undefined)) {
        const label = g.description || g.name || g.id;
        if (g.id !== undefined) map[g.id] = label;
        if (g.name) map[g.name] = label;
      }
    });
    return map;
  }

  get filteredAggregates() {
    const q = this.aggregateSearch.trim().toLowerCase();
    if (!q) return this.aggregates;
    return this.aggregates.filter((a) =>
      String(a.name ?? "").toLowerCase().includes(q),
    );
  }

  get filteredCerts() {
    const q = this.certSearch.trim().toLowerCase();
    if (!q) return this.certs;
    return this.certs.filter((c) =>
      String(c.cert_number ?? "").toLowerCase().includes(q),
    );
  }

  get filteredLicenses() {
    const q = this.licenseSearch.trim().toLowerCase();
    if (!q) return this.licenses;
    return this.licenses.filter((l) =>
      String(l.lic_number ?? "").toLowerCase().includes(q),
    );
  }

  get filteredArticles() {
    const q = this.articleSearch.trim().toLowerCase();
    if (!q) return this.articles;
    return this.articles.filter((a) =>
      String(a.name ?? "").toLowerCase().includes(q),
    );
  }

  get filteredSetContents() {
    const q = this.setContentSearch.trim().toLowerCase();
    if (!q) return this.setContents;
    return this.setContents.filter((s) =>
      String(s.name ?? "").toLowerCase().includes(q),
    );
  }

  setSearchQuery = (value) => {
    this.searchQuery = value;
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this._searchTimer = setTimeout(() => {
      this.loadProducts();
    }, 300);
  };

  setArchivedFilter = (mode) => {
    this.archivedFilter = mode;
    this.loadProducts();
  };

  toggleProductGroupFilter = (groupId) => {
    if (this.selectedProductGroups.includes(groupId)) {
      this.selectedProductGroups = this.selectedProductGroups.filter(
        (id) => id !== groupId,
      );
    } else {
      this.selectedProductGroups = [...this.selectedProductGroups, groupId];
    }
    this.loadProducts();
  };

  clearProductGroupFilters = () => {
    if (this.selectedProductGroups.length === 0) return;
    this.selectedProductGroups = [];
    this.loadProducts();
  };

  loadReferences = async () => {
    const [groupsRes, orgsRes, tplRes, genRes, fnRes] = await Promise.allSettled([
      fetchProductGroupsInfo(),
      fetchCrptOrganizations(),
      fetchPrintTemplatesLookup(),
      fetchCodeGeneratorsLookup(),
      fetchFactoryNumbers(),
    ]);
    console.log('!groupsRes', groupsRes)
    runInAction(() => {
      if (groupsRes.status === "fulfilled") {
        this.productGroups = groupsRes.value;
      }
      if (orgsRes.status === "fulfilled") {
        this.crptOrganizations = orgsRes.value;
      }
      if (tplRes.status === "fulfilled") {
        this.printTemplates = tplRes.value;
      }
      if (genRes.status === "fulfilled") {
        this.codeGenerators = genRes.value;
      }
      if (fnRes.status === "fulfilled") {
        this.factoryNumbers = fnRes.value;
      }
      this.referencesLoaded = true;
    });
  };

  loadProducts = async () => {
    const requestId = ++this._loadRequestId;
    this.loading = true;
    this.error = null;

    let archivedParam = null;
    if (this.archivedFilter === "active") archivedParam = false;
    if (this.archivedFilter === "archived") archivedParam = true;

    try {
      const items = await fetchProductsList({
        q: this.searchQuery,
        archived: archivedParam,
        productGroups: this.selectedProductGroups,
      });
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.products = items;
        this.hasLoadedOnce = true;
        this.loading = false;
      });
    } catch (err) {
      if (requestId !== this._loadRequestId) return;
      runInAction(() => {
        this.error = err.message || "Не удалось загрузить список продукции";
        this.hasLoadedOnce = true;
        this.loading = false;
      });
    }
  };

  toggleProductArchived = async (product) => {
    if (!product?.gtin || this.archivingGtin) return;
    this.archivingGtin = product.gtin;
    this.error = null;
    try {
      await patchProductArchived(product.gtin, !product.archived);
      await this.loadProducts();
    } catch (err) {
      runInAction(() => {
        this.error = err.message || "Не удалось изменить статус архивации";
      });
    } finally {
      runInAction(() => {
        this.archivingGtin = null;
      });
    }
  };

  resetDrawerCollections = () => {
    this.aggregates = [];
    this.deletedAggregateIds = [];
    this.aggregateSearch = "";
    this.controllerParams = [];
    this.certs = [];
    this.deletedCertIds = [];
    this.certSearch = "";
    this.licenses = [];
    this.deletedLicenseIds = [];
    this.licenseSearch = "";
    this.articles = [];
    this.deletedArticleIds = [];
    this.articleSearch = "";
    this.setContents = [];
    this.setContentSearch = "";
  };

  openCreateDrawer = () => {
    this._drawerRequestId += 1;
    this.drawerOpen = true;
    this.drawerMode = "create";
    this.drawerGtin = null;
    this.drawerLoading = false;
    this.drawerError = null;
    this.drawerNotice = null;
    this.activeDrawerTab = "main";
    this.form = createDefaultProductForm();
    this.formErrors = {};
    this.resetDrawerCollections();
    if (!this.referencesLoaded) {
      this.loadReferences();
    }
  };

  openEditDrawer = async (product) => {
    const gtin = product?.gtin;
    if (!gtin) return;
    const requestId = ++this._drawerRequestId;

    this.drawerOpen = true;
    this.drawerMode = "edit";
    this.drawerGtin = gtin;
    this.drawerLoading = true;
    this.drawerError = null;
    this.drawerNotice = null;
    this.activeDrawerTab = "main";
    this.formErrors = {};
    this.resetDrawerCollections();

    if (!this.referencesLoaded) {
      this.loadReferences();
    }

    try {
      const [
        cardRes,
        aggrRes,
        certsRes,
        licsRes,
        artsRes,
        setRes,
      ] = await Promise.allSettled([
        fetchProductByGtin(gtin),
        fetchProductAggregates(gtin),
        fetchProductCerts(gtin),
        fetchProductLicenses(gtin),
        fetchProductArticles(gtin),
        fetchSetContents(gtin),
      ]);

      if (requestId !== this._drawerRequestId || !this.drawerOpen) return;

      if (cardRes.status === "rejected") {
        throw cardRes.reason;
      }

      const cardData = cardRes.value;
      const aggrList = aggrRes.status === "fulfilled" ? aggrRes.value : [];
      const certList = certsRes.status === "fulfilled" ? certsRes.value : [];
      const licList = licsRes.status === "fulfilled" ? licsRes.value : [];
      const artList = artsRes.status === "fulfilled" ? artsRes.value : [];
      const setList = setRes.status === "fulfilled" ? setRes.value : [];

      runInAction(() => {
        this.form = productApiToForm(cardData);
        this.aggregates = (Array.isArray(aggrList) ? aggrList : []).map((a) => ({
          ...createDefaultAggregateForm(a.level ?? 1),
          ...a,
          _localKey: `aggr-id-${a.id}`,
          aggr_gtin: a.aggr_gtin ?? "",
        }));

        const ctrlList = Array.isArray(cardData?.controller_params)
          ? cardData.controller_params
          : [];
        this.controllerParams = ctrlList.map((cp) => ({
          ...createDefaultControllerParamForm(),
          ...cp,
          _localKey: `ctrl-id-${cp.id ?? Math.random()}`,
          _nodeLocalKey: cp.node_id != null ? `aggr-id-${cp.node_id}` : "",
          description: cp.description ?? "",
        }));

        this.certs = (Array.isArray(certList) ? certList : []).map((c) => ({
          ...createDefaultCertForm(),
          ...c,
          _localKey: `cert-id-${c.cert_id ?? Math.random()}`,
          well_number: c.well_number ?? "",
        }));

        this.licenses = (Array.isArray(licList) ? licList : []).map((l) => ({
          ...createDefaultLicenseForm(),
          ...l,
          _localKey: `lic-id-${l.lic_id ?? Math.random()}`,
        }));

        this.articles = (Array.isArray(artList) ? artList : []).map((art) => {
          const base = createDefaultArticleForm();
          const rawOverrides = art.overrides || {};
          const enabledOverrides = {};
          const overrideValues = { ...base.overrideValues };
          ARTICLE_OVERRIDE_FIELDS.forEach((field) => {
            if (Object.hasOwn(rawOverrides, field.key) && rawOverrides[field.key] !== undefined) {
              enabledOverrides[field.key] = true;
              overrideValues[field.key] =
                rawOverrides[field.key] === null &&
                (field.type === "text" || field.type === "digits" || field.type === "inn")
                  ? ""
                  : rawOverrides[field.key];
            }
          });
          return {
            ...base,
            _localKey: `art-id-${art.id}`,
            id: art.id,
            code: art.code ?? "",
            name: art.name ?? "",
            enabledOverrides,
            overrideValues,
          };
        });

        this.setContents = Array.isArray(setList) ? setList : [];
        this.drawerLoading = false;
      });
    } catch (err) {
      if (requestId !== this._drawerRequestId || !this.drawerOpen) return;
      runInAction(() => {
        this.drawerError = err.message || "Не удалось загрузить карточку товара";
        this.drawerLoading = false;
      });
    }
  };

  closeDrawer = () => {
    if (this.saving) return;
    this._drawerRequestId += 1;
    this.drawerOpen = false;
    this.drawerError = null;
    this.drawerNotice = null;
    this.formErrors = {};
  };

  setActiveDrawerTab = (tab) => {
    this.activeDrawerTab = tab;
  };

  setFormField = (field, value) => {
    if (field === "pg") {
      this.form = applyProductGroupChange(this.form, value);
    } else if (field === "contract_role") {
      this.form = switchContractRole(this.form, value);
    } else {
      this.form = {
        ...this.form,
        [field]: value,
      };
    }

    if (this.formErrors[field]) {
      const next = { ...this.formErrors };
      delete next[field];
      this.formErrors = next;
    }
    if ((field === "owner_inn" || field === "producer_inn" || field === "contract_commissioning" || field === "contract_role") && this.formErrors.contract_inn) {
      const next = { ...this.formErrors };
      delete next.contract_inn;
      this.formErrors = next;
    }
  };

  // Фасовки
  setAggregateSearch = (value) => {
    this.aggregateSearch = value;
  };

  addAggregate = () => {
    const maxLevel = this.aggregates.reduce(
      (max, item) => Math.max(max, Number(item.level) || 0),
      0,
    );
    this.aggregates = [
      ...this.aggregates,
      createDefaultAggregateForm(maxLevel + 1),
    ];
  };

  updateAggregateField = (localKey, field, value) => {
    this.aggregates = this.aggregates.map((item) => {
      if (item._localKey !== localKey) return item;
      const next = { ...item, [field]: value };
      // Правило: print_only становится true, как только выбран упрощённый шаблон
      if (field === "plain_template_id" && value) {
        next.print_only = true;
      }
      return next;
    });

    // Синхронизируем node_name в параметрах контроллера при смене имени фасовки
    if (field === "name") {
      this.controllerParams = this.controllerParams.map((cp) =>
        cp._nodeLocalKey === localKey ? { ...cp, node_name: value } : cp,
      );
    }
  };

  removeAggregate = (localKey) => {
    const target = this.aggregates.find((a) => a._localKey === localKey);
    if (!target) return;
    if (target.id != null && !this.deletedAggregateIds.includes(target.id)) {
      this.deletedAggregateIds = [...this.deletedAggregateIds, target.id];
    }
    this.aggregates = this.aggregates.filter((a) => a._localKey !== localKey);
    // Снимаем параметры контроллера, привязанные к удалённой фасовке
    this.controllerParams = this.controllerParams.filter(
      (cp) =>
        cp._nodeLocalKey !== localKey &&
        (target.id == null || Number(cp.node_id) !== Number(target.id)),
    );
  };

  // Параметры контроллера
  addControllerParam = () => {
    const firstAggr = this.aggregates[0] || null;
    const item = createDefaultControllerParamForm();
    if (firstAggr) {
      item.node_id = firstAggr.id ?? null;
      item._nodeLocalKey = firstAggr._localKey;
      item.node_name = firstAggr.name || "";
    }
    this.controllerParams = [...this.controllerParams, item];
  };

  updateControllerParamField = (localKey, field, value) => {
    this.controllerParams = this.controllerParams.map((cp) => {
      if (cp._localKey !== localKey) return cp;
      if (field === "_nodeLocalKey") {
        if (!value) {
          return { ...cp, _nodeLocalKey: "", node_id: null };
        }
        const aggr = this.aggregates.find((a) => a._localKey === value);
        return {
          ...cp,
          _nodeLocalKey: value,
          node_id: aggr?.id ?? null,
          node_name: aggr?.name ?? cp.node_name,
        };
      }
      return { ...cp, [field]: value };
    });
  };

  removeControllerParam = (localKey) => {
    this.controllerParams = this.controllerParams.filter(
      (cp) => cp._localKey !== localKey,
    );
  };

  // Сертификаты
  setCertSearch = (value) => {
    this.certSearch = value;
  };

  addCert = () => {
    this.certs = [...this.certs, createDefaultCertForm()];
  };

  updateCertField = (localKey, field, value) => {
    this.certs = this.certs.map((c) =>
      c._localKey === localKey ? { ...c, [field]: value } : c,
    );
  };

  removeCert = (localKey) => {
    const target = this.certs.find((c) => c._localKey === localKey);
    if (!target) return;
    if (target.cert_id != null && !this.deletedCertIds.includes(target.cert_id)) {
      this.deletedCertIds = [...this.deletedCertIds, target.cert_id];
    }
    this.certs = this.certs.filter((c) => c._localKey !== localKey);
  };

  // Лицензии на производство
  setLicenseSearch = (value) => {
    this.licenseSearch = value;
  };

  addLicense = () => {
    this.licenses = [...this.licenses, createDefaultLicenseForm()];
  };

  updateLicenseField = (localKey, field, value) => {
    this.licenses = this.licenses.map((l) =>
      l._localKey === localKey ? { ...l, [field]: value } : l,
    );
  };

  removeLicense = (localKey) => {
    const target = this.licenses.find((l) => l._localKey === localKey);
    if (!target) return;
    if (target.lic_id != null && !this.deletedLicenseIds.includes(target.lic_id)) {
      this.deletedLicenseIds = [...this.deletedLicenseIds, target.lic_id];
    }
    this.licenses = this.licenses.filter((l) => l._localKey !== localKey);
  };

  // Артикулы
  setArticleSearch = (value) => {
    this.articleSearch = value;
  };

  addArticle = () => {
    this.articles = [...this.articles, createDefaultArticleForm()];
  };

  updateArticleField = (localKey, field, value) => {
    this.articles = this.articles.map((a) =>
      a._localKey === localKey ? { ...a, [field]: value } : a,
    );
  };

  toggleArticleOverride = (localKey, fieldKey, enabled) => {
    this.articles = this.articles.map((a) => {
      if (a._localKey !== localKey) return a;
      return {
        ...a,
        enabledOverrides: {
          ...a.enabledOverrides,
          [fieldKey]: Boolean(enabled),
        },
      };
    });
  };

  updateArticleOverrideValue = (localKey, fieldKey, value) => {
    this.articles = this.articles.map((a) => {
      if (a._localKey !== localKey) return a;
      return {
        ...a,
        overrideValues: {
          ...a.overrideValues,
          [fieldKey]: value,
        },
      };
    });
  };

  removeArticle = (localKey) => {
    const target = this.articles.find((a) => a._localKey === localKey);
    if (!target) return;
    if (target.id != null && !this.deletedArticleIds.includes(target.id)) {
      this.deletedArticleIds = [...this.deletedArticleIds, target.id];
    }
    this.articles = this.articles.filter((a) => a._localKey !== localKey);
  };

  // Состав набора
  setSetContentSearch = (value) => {
    this.setContentSearch = value;
  };

  saveProductCard = async () => {
    const isCreate = this.drawerMode === "create";
    const targetGtin = isCreate
      ? String(this.form.gtin ?? "").trim()
      : this.drawerGtin;

    // Предварительная проверка всех вкладок до начала цепочки запросов
    const scalarResult = validateAndPrepareProductScalars(this.form, { isCreate });
    const aggrResult = validateAndPrepareAggregates(this.aggregates, targetGtin);
    const ctrlResult = validateAndPrepareControllerParams(
      this.controllerParams,
      this.aggregates,
      this.deletedAggregateIds,
    );
    const certResult = validateAndPrepareCerts(
      this.certs,
      targetGtin,
      this.form.pg,
    );
    const licResult = validateAndPrepareLicenses(this.licenses, targetGtin);
    const artResult = validateAndPrepareArticles(this.articles);

    const allSubErrors = [
      ...aggrResult.errors,
      ...ctrlResult.errors,
      ...certResult.errors,
      ...licResult.errors,
      ...artResult.errors,
    ];

    if (Object.keys(scalarResult.errors).length > 0 || allSubErrors.length > 0) {
      this.formErrors = scalarResult.errors;
      if (allSubErrors.length > 0) {
        this.drawerError = allSubErrors[0];
      } else {
        this.drawerError = "Проверьте правильность заполнения полей";
        const mainErrorKeys = new Set([
          "gtin",
          "name",
          "lifetime",
          "assortment_number",
        ]);
        const hasMainError = Object.keys(scalarResult.errors).some((k) =>
          mainErrorKeys.has(k),
        );
        this.activeDrawerTab = hasMainError ? "main" : "additional";
      }
      return false;
    }

    this.saving = true;
    this.drawerError = null;
    this.drawerNotice = null;
    this.formErrors = {};

    const idempotencyKey = generateOperationUuid();
    let createdInThisRun = false;
    let currentStep = "Основные поля";

    try {
      // Шаг 1: POST или PATCH скалярных полей (без controller_params)
      currentStep = "Основные поля";
      if (isCreate) {
        await createProduct(scalarResult.scalarPayload, idempotencyKey);
        createdInThisRun = true;
        runInAction(() => {
          this.drawerMode = "edit";
          this.drawerGtin = targetGtin;
        });
      } else {
        await updateProduct(targetGtin, scalarResult.scalarPayload, idempotencyKey);
      }

      // Шаг 2: Фасовки — удаление, затем создание и изменение
      currentStep = "Фасовки";
      if (this.deletedAggregateIds.length > 0) {
        await deleteProductAggregates(
          [...this.deletedAggregateIds],
          idempotencyKey,
        );
        runInAction(() => {
          this.deletedAggregateIds = [];
        });
      }

      const localKeyToServerId = new Map();
      for (const item of aggrResult.items) {
        if (item.id != null) {
          await updateProductAggregate(item.id, item.payload, idempotencyKey);
          localKeyToServerId.set(item._localKey, Number(item.id));
        } else {
          const created = await createProductAggregate(
            item.payload,
            idempotencyKey,
          );
          const createdId = extractCreatedId(created, [
            "id",
            "id_product_aggregates",
          ]);
          if (createdId != null) {
            localKeyToServerId.set(item._localKey, createdId);
            runInAction(() => {
              this.aggregates = this.aggregates.map((a) =>
                a._localKey === item._localKey ? { ...a, id: createdId } : a,
              );
              this.controllerParams = this.controllerParams.map((cp) =>
                cp._nodeLocalKey === item._localKey
                  ? { ...cp, node_id: createdId }
                  : cp,
              );
            });
          }
        }
      }

      // Шаг 3: PATCH controller_params и границы веса / measure_unit
      currentStep = "Параметры контроллера";
      const finalCtrl = validateAndPrepareControllerParams(
        this.controllerParams,
        this.aggregates,
        this.deletedAggregateIds,
        localKeyToServerId,
      );
      if (finalCtrl.errors.length > 0) {
        throw new Error(finalCtrl.errors[0]);
      }

      await updateProduct(
        targetGtin,
        {
          controller_params: finalCtrl.payloadItems,
          ...scalarResult.weightPatchFields,
        },
        idempotencyKey,
      );

      // Шаг 4: Сертификаты
      currentStep = "Сертификаты";
      if (this.deletedCertIds.length > 0) {
        await deleteProductCerts([...this.deletedCertIds], idempotencyKey);
        runInAction(() => {
          this.deletedCertIds = [];
        });
      }

      for (let i = 0; i < certResult.items.length; i += 1) {
        const certItem = certResult.items[i];
        const draftCert = this.certs[i];
        if (certItem.cert_id != null) {
          await updateProductCert(
            certItem.cert_id,
            certItem.payload,
            idempotencyKey,
          );
        } else {
          const created = await createProductCert(
            certItem.payload,
            idempotencyKey,
          );
          const createdId = extractCreatedId(created, ["cert_id", "id"]);
          if (createdId != null && draftCert) {
            runInAction(() => {
              this.certs = this.certs.map((c) =>
                c._localKey === draftCert._localKey
                  ? { ...c, cert_id: createdId }
                  : c,
              );
            });
          }
        }
      }

      // Шаг 5: Лицензии на производство
      currentStep = "Лицензии на производство";
      if (this.deletedLicenseIds.length > 0) {
        await deleteProductLicenses(
          [...this.deletedLicenseIds],
          idempotencyKey,
        );
        runInAction(() => {
          this.deletedLicenseIds = [];
        });
      }

      for (let i = 0; i < licResult.items.length; i += 1) {
        const licItem = licResult.items[i];
        const draftLic = this.licenses[i];
        if (licItem.lic_id != null) {
          await updateProductLicense(
            licItem.lic_id,
            licItem.payload,
            idempotencyKey,
          );
        } else {
          const created = await createProductLicense(
            licItem.payload,
            idempotencyKey,
          );
          const createdId = extractCreatedId(created, ["lic_id", "id"]);
          if (createdId != null && draftLic) {
            runInAction(() => {
              this.licenses = this.licenses.map((l) =>
                l._localKey === draftLic._localKey
                  ? { ...l, lic_id: createdId }
                  : l,
              );
            });
          }
        }
      }

      // Шаг 6: Артикулы (удаление по одному id, затем создание/обновление)
      currentStep = "Артикулы";
      if (this.deletedArticleIds.length > 0) {
        for (const delId of [...this.deletedArticleIds]) {
          await deleteProductArticle(delId, idempotencyKey);
          runInAction(() => {
            this.deletedArticleIds = this.deletedArticleIds.filter(
              (id) => id !== delId,
            );
          });
        }
      }

      for (let i = 0; i < artResult.items.length; i += 1) {
        const artItem = artResult.items[i];
        const draftArt = this.articles[i];
        if (artItem.id != null) {
          await updateProductArticle(
            artItem.id,
            artItem.payload,
            idempotencyKey,
          );
        } else {
          const created = await createProductArticle(
            targetGtin,
            artItem.payload,
            idempotencyKey,
          );
          const createdId = extractCreatedId(created, ["id"]);
          if (createdId != null && draftArt) {
            runInAction(() => {
              this.articles = this.articles.map((a) =>
                a._localKey === draftArt._localKey
                  ? { ...a, id: createdId }
                  : a,
              );
            });
          }
        }
      }

      runInAction(() => {
        this.drawerOpen = false;
      });
      await this.loadProducts();
      return true;
    } catch (err) {
      runInAction(() => {
        const errMsg = err?.message || "Неизвестная ошибка";
        if (createdInThisRun) {
          this.drawerError = `GTIN ${targetGtin} уже создан на сервере, но шаг «${currentStep}» завершился ошибкой: ${errMsg}. Повторное сохранение обновит карточку без повторного создания.`;
        } else {
          this.drawerError = `Ошибка на шаге «${currentStep}»: ${errMsg}`;
        }
      });
      if (createdInThisRun) {
        this.loadProducts();
      }
      return false;
    } finally {
      runInAction(() => {
        this.saving = false;
      });
    }
  };
}

const productsStore = new ProductsStore();
export default productsStore;
