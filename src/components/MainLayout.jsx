import { Outlet } from "react-router-dom";
import { AppFooter } from "./AppFooter.jsx";
import { Navbar } from "./Navbar.jsx";

export function MainLayout() {
  return (
    <div className="layout">
      <Navbar />
      <main className="layout-main">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
}
