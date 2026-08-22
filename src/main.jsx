import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeScanbot } from "./services/scanbotService";
import { SCANBOT_LICENSE_KEY } from "./config";

// Initialize Scanbot Web SDK with license key on startup
initializeScanbot(SCANBOT_LICENSE_KEY).catch((err) => {
    console.error("Scanbot initialization error in main.jsx:", err);
});

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
