import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import "./premium.css";
import "./premium-motion.css";

const root = document.getElementById("root");
const app = <StrictMode><App/></StrictMode>;
if (root.dataset.prerendered === (window.location.pathname.replace(/\/+$/, "") || "/") && !window.location.search) hydrateRoot(root, app);
else createRoot(root).render(app);
