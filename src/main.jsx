import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import "./premium.css";
import "./premium-motion.css";

const root = document.getElementById("root");
const nonce = document.querySelector('meta[name="csp-nonce"]')?.content;
const app = <StrictMode>{nonce ? <CacheProvider value={createCache({key:"aksh-admin",nonce})}><App/></CacheProvider> : <App/>}</StrictMode>;
if (root.dataset.prerendered === (window.location.pathname.replace(/\/+$/, "") || "/") && !window.location.search) hydrateRoot(root, app);
else createRoot(root).render(app);
