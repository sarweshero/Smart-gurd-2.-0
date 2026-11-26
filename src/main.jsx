import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";
import { StoreProvider } from "./store.jsx";
import { SimProvider } from "./sim.jsx";
import { registerSW } from "./lib/pwa.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <StoreProvider>
      <SimProvider>
        <App />
      </SimProvider>
    </StoreProvider>
  </StrictMode>
);
registerSW();
