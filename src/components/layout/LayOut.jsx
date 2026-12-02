import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Header, Layout, Main } from "@dmc/ui";

export function LayOut() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      key: "equipment",
      label: "Оборудование",
      active: location.pathname.startsWith("/equipment"),
      onClick: () => navigate("/equipment"),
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
