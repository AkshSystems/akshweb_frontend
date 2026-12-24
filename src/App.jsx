import { lazy,Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MainLayout } from "./components/MainLayout.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import BlogDetailPage from "./pages/BlogDetailPage.jsx";
import BlogsPage from "./pages/BlogsPage.jsx";
import EditorialArticlePage from "./pages/EditorialArticlePage.jsx";
import CareerPage from "./pages/CareerPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import InternationalPage from "./pages/InternationalPage.jsx";
import ProjectBriefPage from "./pages/ProjectBriefPage.jsx";
import { TermsPage, PoliciesPage } from "./pages/LegalPage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import { AnalyticsControls } from "./analytics/AnalyticsControls.jsx";
import { RouteSeo } from "./seo/SeoHead.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import ServiceDetailPage, {CatalogDetailPage} from "./pages/ServiceDetailPage.jsx";

const AdminDashboardPage=lazy(()=>import("./pages/AdminDashboardPage.jsx"));
function ContactRoute(){const {search}=useLocation();return <ContactPage key={search}/>;}
export function AppRoutes(){
  return <><RouteSeo/><AnalyticsControls/><Routes>
    <Route path="admin" element={<Suspense fallback={<p className="admin-loading" role="status">Loading admin dashboard…</p>}><AdminDashboardPage/></Suspense>}/>
    <Route element={<MainLayout/>}>
      <Route index element={<HomePage/>}/>
      <Route path="about" element={<AboutPage/>}/>
      <Route path="international" element={<InternationalPage/>}/>
      <Route path="resources/software-project-brief" element={<ProjectBriefPage/>}/>
      <Route path="services" element={<ServicesPage/>}/>
      <Route path="services/:slug" element={<ServiceDetailPage/>}/>
      <Route path="services/catalog/:id" element={<CatalogDetailPage/>}/>
      <Route path="blogs" element={<BlogsPage/>}/>
      <Route path="blogs/guides/:slug" element={<EditorialArticlePage/>}/>
      <Route path="blogs/:id" element={<BlogDetailPage/>}/>
      <Route path="contact" element={<ContactRoute/>}/>
      <Route path="terms-and-conditions" element={<TermsPage/>}/>
      <Route path="terms" element={<Navigate to="/terms-and-conditions" replace/>}/>
      <Route path="policies" element={<PoliciesPage/>}/>
      <Route path="career" element={<CareerPage/>}/>
      <Route path="career/:id" element={<JobDetailPage/>}/>
      <Route path="careers" element={<Navigate to="/career" replace/>}/>
      <Route path="home" element={<Navigate to="/" replace/>}/>
      <Route path="*" element={<NotFoundPage/>}/>
    </Route>
  </Routes></>;
}
export default function App(){return <BrowserRouter><AppRoutes/></BrowserRouter>;}
