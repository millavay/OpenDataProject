// The browser starts here because index.html loads this file.
// React puts App inside the <div id="root"> element from index.html.
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

createRoot(document.getElementById("root")!).render(<App />);
