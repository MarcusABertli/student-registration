import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import ParticleScene from "./components/ParticleScene";
import ScrollProgress from "./components/ScrollProgress";
import ChatAssistant from "./components/ChatAssistant";
import HeroAuthModal from "./components/HeroAuthModal";
import { AuthProvider } from "./context/AuthContext";
import { MusicProvider } from "./context/MusicContext";
import {
  initSmoothWheelScroll,
  prefersReducedMotion,
  scrollToTarget,
} from "./utils/animations";
import HomePage from "./pages/HomePage";

const EventsPage = lazy(() => import("./pages/EventsPage"));
const ProShowsPage = lazy(() => import("./pages/ProShowsPage"));
const SchedulePage = lazy(() => import("./pages/SchedulePage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const SponsorsPage = lazy(() => import("./pages/SponsorsPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const TicketPage = lazy(() => import("./pages/TicketPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const TeacherDashboardPage = lazy(() => import("./pages/TeacherDashboardPage"));

function AppShell() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith("/teacher/dashboard");
  const isRegister = location.pathname === "/register";

  useEffect(() => {
    if (isDashboard || prefersReducedMotion()) return undefined;
    return initSmoothWheelScroll();
  }, [isDashboard]);

  useEffect(() => {
    if (location.hash) {
      const rafId = requestAnimationFrame(() => {
        const target = document.querySelector(location.hash);
        if (target) {
          scrollToTarget(target, { immediate: false, duration: 0.9 });
        }
      });
      return () => cancelAnimationFrame(rafId);
    }
    scrollToTarget(0, { immediate: true });
    return undefined;
  }, [location.pathname, location.hash]);

  return (
    <>
      {!isDashboard && <ScrollProgress />}
      {!isDashboard && !isRegister && <ParticleScene />}
      {!isDashboard && !isRegister && <div className="doom-vignette" aria-hidden="true" />}
      {!isDashboard && !isRegister && <div className="doom-film-grain" aria-hidden="true" />}
      <HeroAuthModal />
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:track" element={<EventsPage />} />
          <Route path="/workshops" element={<Navigate to="/events" replace />} />
          <Route path="/pro-shows" element={<ProShowsPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/Gallery" element={<GalleryPage />} />
          <Route path="/leaderboard" element={<Navigate to="/events?group=day1" replace />} />
          <Route path="/leaderboard/:day" element={<Navigate to="/events?group=day1" replace />} />
          <Route path="/winners" element={<Navigate to="/events?group=day1" replace />} />
          <Route path="/winners/:day" element={<Navigate to="/events?group=day1" replace />} />
          <Route path="/sponsors" element={<SponsorsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/ticket/:ticketId" element={<TicketPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/teacher/dashboard" element={<TeacherDashboardPage />} />
          <Route
            path="/dashboard/teacher"
            element={<Navigate to="/teacher/dashboard" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {!isDashboard && <ChatAssistant />}
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <MusicProvider>
            <AppShell />
          </MusicProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
