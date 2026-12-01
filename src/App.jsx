import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { EquipmentPage } from "./pages/EquipmentPage";

export function App() {
  return (
    <Routes>
      <Route path="/equipment" element={<EquipmentPage />} />
      <Route path="/" element={<Navigate to="/equipment" replace />} />
      <Route path="*" element={<Navigate to="/equipment" replace />} />
    </Routes>
  );
}

export default App;
