// ============================================================================
// main.jsx - the entry point
// ----------------------------------------------------------------------------
// This file connects React to the HTML page. It runs once when the app starts.
//
//   createRoot(...)  grabs the #root element from index.html
//   .render(jsx)     mounts the component tree into it
//   StrictMode       development-only checks (double-invokes some functions on
//                    purpose, to surface unsafe side effects early)
// ============================================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
