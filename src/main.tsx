import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { App } from "./App";
import { ProspectsProvider } from "./features/prospects/ProspectsContext";
import "./styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    <HashRouter>
      <ProspectsProvider>
        <App />
      </ProspectsProvider>
    </HashRouter>
  </StrictMode>
);
