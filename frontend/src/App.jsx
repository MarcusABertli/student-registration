import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import ParticleScene from "./components/ParticleScene";
import ScrollProgress from "./components/ScrollProgress";
import ChatAssistant from "./components/ChatAssistant";
import HomePage from "./pages/HomePage";

const EventsPage = lazy(() => import("./pages/EventsPage"));
const WorkshopsPage = lazy(() => import("./pages/WorkshopsPage"));
const ProShowsPage = lazy(() => import("./pages/ProShowsPage"));
const SchedulePage = lazy(() => import("./pages/SchedulePage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const SponsorsPage = lazy(() => import("./pages/SponsorsPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const TicketPage = lazy(() => import("./pages/TicketPage"));

function AppShell() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 60);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <ScrollProgress />
      <ParticleScene showMorphModels={isHome} />
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:track" element={<EventsPage />} />
          <Route path="/workshops" element={<WorkshopsPage />} />
          <Route path="/pro-shows" element={<ProShowsPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/Gallery" element={<GalleryPage />} />
          <Route path="/sponsors" element={<SponsorsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/ticket/:ticketId" element={<TicketPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ChatAssistant />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}
