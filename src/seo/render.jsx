import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "../App.jsx";
export function renderPath(path) {
  return renderToString(<StrictMode><StaticRouter location={path}><AppRoutes/></StaticRouter></StrictMode>);
}
