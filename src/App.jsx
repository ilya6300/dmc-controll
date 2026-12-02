import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LayOut } from "./components/layout/LayOut";
import { EquipmentPage } from "./pages/EquipmentPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LayOut />}>
        <Route index element={<Navigate to="/equipment" replace />} />
        <Route path="equipment" element={<EquipmentPage />} />
        <Route path="*" element={<Navigate to="/equipment" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
