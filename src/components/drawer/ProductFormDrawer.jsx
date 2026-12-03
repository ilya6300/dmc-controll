import React from "react";
import { observer } from "mobx-react-lite";
import {
  Button,
  Container,
  SideDrawer,
  SideDrawerCloseButton,
  Text,
} from "@dmc/ui";
import productsStore from "../../stores/ProductsStore";
import { ProductMainTab } from "./product/ProductMainTab";
import { ProductAdditionalTab } from "./product/ProductAdditionalTab";
import { ProductAggregatesTab } from "./product/ProductAggregatesTab";
import { ProductControllerParamsTab } from "./product/ProductControllerParamsTab";
import { ProductCertsTab } from "./product/ProductCertsTab";
import { ProductLicensesTab } from "./product/ProductLicensesTab";
import { ProductArticlesTab } from "./product/ProductArticlesTab";
import { ProductSetContentsTab } from "./product/ProductSetContentsTab";

export const ProductFormDrawer = observer(() => {
  const store = productsStore;
  const {
    drawerOpen,
    drawerMode,
    drawerGtin,
    drawerLoading,
    drawerError,
    activeDrawerTab,
    saving,
    form,
  } = store;

  const title =
    drawerMode === "create"
      ? "Новый товар"
      : `${form.name || "Товар"} · ${drawerGtin || ""}`;

  const tabs = [
    { key: "main", label: "Основное" },
    { key: "additional", label: "Дополнительно" },
    { key: "aggregates", label: `Фасовки (${store.aggregates.length})` },
    {
      key: "controllers",
      label: `Контроллер (${store.controllerParams.length})`,
    },
    { key: "certs", label: `Сертификаты (${store.certs.length})` },
    { key: "licenses", label: `Лицензии (${store.licenses.length})` },
    { key: "articles", label: `Артикулы (${store.articles.length})` },
    ...(form.type === "BUNDLE"
      ? [
          {
            key: "set_contents",
            label: `Состав набора (${store.setContents.length})`,
          },
        ]
      : []),
  ];

  const currentTab =
    activeDrawerTab === "set_contents" && form.type !== "BUNDLE"
      ? "main"
      : activeDrawerTab;

  return (
    <SideDrawer
      open={drawerOpen}
      onClose={store.closeDrawer}
      title={title}
      titleId="product-drawer-title"
      toolbar={<SideDrawerCloseButton onClick={store.closeDrawer} />}
      footer={
        <Container justify="end" align="center" gap={8}>
          <Button
            variant="outline"
            disabled={saving}
            onClick={store.closeDrawer}
          >
            Отмена
          </Button>
          <Button
            variant="primary"
            disabled={saving || drawerLoading}
            onClick={store.saveProductCard}
          >
            {saving ? "Сохранение…" : "Сохранить"}
          </Button>
        </Container>
      }
    >
      <Container direction="col" gap={12}>
        {drawerError && (
          <div className="equipment-error-banner" role="alert">
            {drawerError}
          </div>
        )}

        {drawerLoading ? (
          <Text variant="p">Загрузка карточки товара…</Text>
        ) : (
          <>
            <div className="products-drawer-tabs" role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={currentTab === tab.key}
                  data-active={currentTab === tab.key ? "true" : "false"}
                  className="products-tab-btn"
                  onClick={() => store.setActiveDrawerTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {currentTab === "main" && <ProductMainTab />}
            {currentTab === "additional" && <ProductAdditionalTab />}
            {currentTab === "aggregates" && <ProductAggregatesTab />}
            {currentTab === "controllers" && <ProductControllerParamsTab />}
            {currentTab === "certs" && <ProductCertsTab />}
            {currentTab === "licenses" && <ProductLicensesTab />}
            {currentTab === "articles" && <ProductArticlesTab />}
            {currentTab === "set_contents" && <ProductSetContentsTab />}
          </>
        )}
      </Container>
    </SideDrawer>
  );
});
