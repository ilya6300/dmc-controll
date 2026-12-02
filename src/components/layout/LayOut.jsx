import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Header, Layout, Main } from "@dmc/ui";
import { EquipmentIcon, LicensingIcon, ProductsIcon } from "../icons/Icons";

export function LayOut() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      key: "equipment",
      label: "Оборудование",
      icon: <EquipmentIcon />,
      active: location.pathname.startsWith("/equipment"),
      onClick: () => navigate("/equipment"),
    },
    {
      key: "products",
      label: "Продукция",
      icon: <ProductsIcon />,
      active: location.pathname.startsWith("/products"),
      onClick: () => navigate("/products"),
    },
    {
      key: "licensing",
      label: "Лицензирование",
      icon: <LicensingIcon />,
      active: location.pathname.startsWith("/licensing"),
      onClick: () => navigate("/licensing"),
    },
  ];

  return (
    <Main>
      <Layout
        header={
          <Header
            title="DMC"
            subtitle="сервисная панель"
            items={navItems}
          />
        }
        outlet={<Outlet />}
        contentStyle={{
          maxWidth: 1366,
          width: "100%",
          margin: "0 auto",
        }}
      />
    </Main>
  );
}

export default LayOut;
