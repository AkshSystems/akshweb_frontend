import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/MainLayout.jsx";
import { SmoothScroll } from "./components/common/SmoothScroll.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import BlogDetailPage from "./pages/BlogDetailPage.jsx";
import BlogsPage from "./pages/BlogsPage.jsx";
import CareerPage from "./pages/CareerPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import JobDetailPage from "./pages/JobDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      {/* <SmoothScroll> */}
        <Routes>
        {/* Admin — full-screen, no site navbar/footer */}
        <Route path="admin" element={<AdminDashboardPage />} />

        {/* Public site — wrapped in MainLayout */}
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="blogs" element={<BlogsPage />} />
          <Route path="blogs/:id" element={<BlogDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="career" element={<CareerPage />} />
          <Route path="careers" element={<Navigate to="/career" replace />} />
          <Route path="career/:id" element={<JobDetailPage />} />
          <Route path="home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        </Routes>
      {/* </SmoothScroll> */}
    </BrowserRouter>
  );
}
