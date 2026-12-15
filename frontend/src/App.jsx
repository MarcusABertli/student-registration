import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import ScrollProgress from "./components/ScrollProgress";
import ChatAssistant from "./components/ChatAssistant";
import HomeLoadingScreen from "./components/HomeLoadingScreen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import {
  initSmoothWheelScroll,
  lockScroll,
  prefersReducedMotion,
  scrollToTarget,
  unlockScroll,
} from "./utils/animations";
import {
  isHomeIntroCompleted,
  markHomeIntroCompleted,
  shouldRunHomeIntro,
  subscribeHomeIntroCompleted,
} from "./utils/homeIntroState";

const loadParticleScene = () => import("./components/ParticleScene");
const loadHeroAuthModal = () => import("./components/HeroAuthModal");

const loadHomePage = () => import("./pages/HomePage");
const loadEventsPage = () => import("./pages/EventsPage");
const loadProShowsPage = () => import("./pages/ProShowsPage");
const loadSchedulePage = () => import("./pages/SchedulePage");
const loadGalleryPage = () => import("./pages/GalleryPage");
const loadSponsorsPage = () => import("./pages/SponsorsPage");
const loadTeamPage = () => import("./pages/TeamPage");
const loadContactPage = () => import("./pages/ContactPage");
const loadRegisterPage = () => import("./pages/RegisterPage");
const loadTicketPage = () => import("./pages/TicketPage");
const loadLoginPage = () => import("./pages/LoginPage");
const loadTeacherDashboardPage = () => import("./pages/TeacherDashboardPage");

const ParticleScene = lazy(loadParticleScene);
const HeroAuthModal = lazy(loadHeroAuthModal);

const routeLoadPromises = new Map();
const prefetchedRoutes = new Set();
const navPendingChunks = new Set();
const navPendingListeners = new Set();
let fallbackPendingCount = 0;

function notifyRouteProgress() {
  const active = navPendingChunks.size > 0 || fallbackPendingCount > 0;
  navPendingListeners.forEach((fn) => fn(active));
}

function loadRouteOnce(key, importer) {
  let entry = routeLoadPromises.get(key);
  if (!entry) {
    entry = { done: false, promise: null };
    entry.promise = importer()
      .then((mod) => {
        entry.done = true;
        return mod;
      })
      .catch((err) => {
        routeLoadPromises.delete(key);
        prefetchedRoutes.delete(key);
        throw err;
      });
    routeLoadPromises.set(key, entry);
  }
  return entry;
}

function lazyRoute(key, importer) {
  return lazy(() => {
    const entry = loadRouteOnce(key, importer);
    if (entry.done) return entry.promise;
    navPendingChunks.add(key);
    notifyRouteProgress();
    return entry.promise.finally(() => {
      navPendingChunks.delete(key);
      notifyRouteProgress();
    });
  });
}

const HomePage = lazyRoute("/", loadHomePage);
const EventsPage = lazyRoute("/events", loadEventsPage);
const ProShowsPage = lazyRoute("/pro-shows", loadProShowsPage);
const SchedulePage = lazyRoute("/schedule", loadSchedulePage);
const GalleryPage = lazyRoute("/gallery", loadGalleryPage);
const SponsorsPage = lazyRoute("/sponsors", loadSponsorsPage);
const TeamPage = lazyRoute("/team", loadTeamPage);
const ContactPage = lazyRoute("/contact", loadContactPage);
const RegisterPage = lazyRoute("/register", loadRegisterPage);
const TicketPage = lazyRoute("/ticket", loadTicketPage);
const LoginPage = lazyRoute("/login", loadLoginPage);
const TeacherDashboardPage = lazyRoute("/teacher/dashboard", loadTeacherDashboardPage);

function resolveRoutePrefetchKey(pathname) {
  if (!pathname) return null;
  const clean = pathname.toLowerCase();
  if (clean === "/") return "/";
  if (clean.startsWith("/events")) return "/events";
  if (clean.startsWith("/pro-shows")) return "/pro-shows";
  if (clean.startsWith("/schedule")) return "/schedule";
  if (clean.startsWith("/gallery")) return "/gallery";
  if (clean.startsWith("/sponsors")) return "/sponsors";
  if (clean.startsWith("/team")) return "/team";
  if (clean.startsWith("/contact")) return "/contact";
  if (clean.startsWith("/register")) return "/register";
  if (clean.startsWith("/ticket")) return "/ticket";
  if (clean.startsWith("/login")) return "/login";
  if (clean.startsWith("/teacher/dashboard") || clean.startsWith("/dashboard/teacher")) {
    return "/teacher/dashboard";
  }
  return null;
}

const ROUTE_PREFETCHERS = {
  "/": loadHomePage,
  "/events": loadEventsPage,
  "/pro-shows": loadProShowsPage,
  "/schedule": loadSchedulePage,
  "/gallery": loadGalleryPage,
  "/sponsors": loadSponsorsPage,
  "/team": loadTeamPage,
  "/contact": loadContactPage,
  "/register": loadRegisterPage,
  "/ticket": loadTicketPage,
  "/login": loadLoginPage,
  "/teacher/dashboard": loadTeacherDashboardPage,
};

function prefetchRoute(pathname) {
  const key = resolveRoutePrefetchKey(pathname);
  if (!key || prefetchedRoutes.has(key)) return;
  const loader = ROUTE_LOADERS_LOOKUP(key);
  if (!loader) return;
  prefetchedRoutes.add(key);
  loadRouteOnce(key, loader).promise.catch(() => {});
}

function ROUTE_LOADERS_LOOKUP(key) {
  return ROUTE_PREFETCHERS[key];
}

function TopRouteProgressBar({ suppress = false }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let delayTimer = 0;
    const sync = (active) => {
      if (delayTimer) {
        window.clearTimeout(delayTimer);
        delayTimer = 0;
      }
      if (!active || suppress) {
        setVisible(false);
        return;
      }
      delayTimer = window.setTimeout(() => {
        delayTimer = 0;
        setVisible(true);
      }, 200);
    };

    navPendingListeners.add(sync);
    sync(navPendingChunks.size > 0 || fallbackPendingCount > 0);
    return () => {
      navPendingListeners.delete(sync);
      if (delayTimer) window.clearTimeout(delayTimer);
    };
  }, [suppress]);

  if (!visible) return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-live="polite"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[185] h-[2px] overflow-hidden bg-[#00ff9c]/15"
    >
      <div className="vb27-route-progress-bar h-full w-1/2 bg-gradient-to-r from-[#00b473] via-[#00ff9c] to-[#9dffd6] shadow-[0_0_12px_rgba(0,255,156,0.85)]" />
    </div>
  );
}

function SuspenseRouteFallback() {
  useEffect(() => {
    fallbackPendingCount += 1;
    notifyRouteProgress();
    return () => {
      fallbackPendingCount = Math.max(0, fallbackPendingCount - 1);
      notifyRouteProgress();
    };
  }, []);

  return <div className="min-h-screen bg-transparent" aria-hidden="true" />;
}

function LazyHeroAuthModal() {
  const { heroAuthOpen } = useAuth();
  if (!heroAuthOpen) return null;
  return (
    <Suspense fallback={null}>
      <HeroAuthModal />
    </Suspense>
  );
}

function AppShell() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith("/teacher/dashboard");
  const isRegister = location.pathname === "/register";
  const isHome = location.pathname === "/";

  const [showHomeLoading, setShowHomeLoading] = useState(
    () => isHome && shouldRunHomeIntro()
  );
  const [particleReady, setParticleReady] = useState(false);
  const prevPathRef = useRef(location.pathname);

  // If user navigates away from home mid-intro, unlock scroll & ensure home doesn't replay intro later
  useEffect(() => {
    if (prevPathRef.current === "/" && location.pathname !== "/") {
      markHomeIntroCompleted();
      setShowHomeLoading(false);
      unlockScroll("hero-intro");
      delete document.documentElement.dataset.vb27Cinematic;
    }
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  // Hide chrome & lock scroll synchronously on first paint when home loading screen is active
  useLayoutEffect(() => {
    if (showHomeLoading) {
      document.documentElement.dataset.vb27Cinematic = "1";
      lockScroll("hero-intro");
    }
  }, [showHomeLoading]);

  // Safety cleanup on unmount
  useEffect(() => {
    return () => {
      unlockScroll("hero-intro");
    };
  }, []);

  useEffect(() => {
    if (isDashboard || prefersReducedMotion()) return undefined;
    return initSmoothWheelScroll();
  }, [isDashboard]);

  // Engage low-power compositor hints early on touch devices or constrained CPUs before WebGL boots
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const isCoarseMobile =
      Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) && window.innerWidth < 900;
    const lowCores =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    if (isCoarseMobile || lowCores) {
      document.documentElement.dataset.lowPower = "1";
    }
    return undefined;
  }, []);

  // Defer ParticleScene (Three.js) until after first paint / idle, and skip entirely on /register and dashboard.
  // On fresh `/` load with loading screen active, start loading right after first paint so shaders compile behind the loading curtain.
  useEffect(() => {
    if (isDashboard || isRegister) return undefined;
    if (particleReady) return undefined;

    let cancelled = false;
    let idleHandle = 0;
    let timeoutHandle = 0;

    const rafId = requestAnimationFrame(() => {
      if (cancelled) return;
      const mountWave = () => {
        if (!cancelled) setParticleReady(true);
      };
      if (showHomeLoading) {
        mountWave();
      } else if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(mountWave, { timeout: 350 });
      } else {
        timeoutHandle = window.setTimeout(mountWave, 150);
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (idleHandle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle) clearTimeout(timeoutHandle);
    };
  }, [isDashboard, isRegister, particleReady, showHomeLoading]);

  // Prefetch route chunks on link hover/focus
  useEffect(() => {
    const onLinkIntent = (e) => {
      const anchor = e.target?.closest?.("a[href]");
      if (!anchor) return;
      const rawHref = anchor.getAttribute("href");
      if (!rawHref || !rawHref.startsWith("/")) return;
      const cleanPath = rawHref.split(/[?#]/)[0];
      prefetchRoute(cleanPath);
    };

    document.addEventListener("pointerover", onLinkIntent, { passive: true });
    document.addEventListener("focusin", onLinkIntent, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onLinkIntent);
      document.removeEventListener("focusin", onLinkIntent);
    };
  }, []);

  // Prefetch route chunks during idle time AFTER the home intro completes (or after idle on non-home routes)
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (navigator.connection?.saveData) return undefined;

    let cancelled = false;
    let idleId = 0;
    let timerId = 0;
    let unsubIntro = () => {};

    const idleQueue = [
      "/events",
      "/register",
      "/team",
      "/gallery",
      "/contact",
      "/pro-shows",
      "/schedule",
      "/sponsors",
      "/login",
    ];

    const scheduleNext = (idx) => {
      if (cancelled || idx >= idleQueue.length) return;
      const run = () => {
        if (cancelled) return;
        prefetchRoute(idleQueue[idx]);
        scheduleNext(idx + 1);
      };
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(run, { timeout: 1500 });
      } else {
        timerId = window.setTimeout(run, 250);
      }
    };

    const startIdlePrefetch = () => {
      if (cancelled) return;
      timerId = window.setTimeout(() => scheduleNext(0), 300);
    };

    if (isHome && !isHomeIntroCompleted() && shouldRunHomeIntro()) {
      unsubIntro = subscribeHomeIntroCompleted(startIdlePrefetch);
    } else {
      startIdlePrefetch();
    }

    return () => {
      cancelled = true;
      unsubIntro();
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
    };
  }, [isHome]);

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

  const handleLoadingComplete = useCallback(() => {
    setShowHomeLoading(false);
  }, []);

  return (
    <>
      {showHomeLoading && <HomeLoadingScreen onComplete={handleLoadingComplete} />}
      <TopRouteProgressBar suppress={showHomeLoading} />
      {!isDashboard && <ScrollProgress />}
      {!isDashboard && !isRegister && particleReady && (
        <Suspense fallback={null}>
          <ParticleScene />
        </Suspense>
      )}
      {!isDashboard && !isRegister && <div className="doom-vignette" aria-hidden="true" />}
      {!isDashboard && !isRegister && <div className="doom-film-grain" aria-hidden="true" />}
      {!isDashboard && <Navbar />}
      <LazyHeroAuthModal />
      <Suspense fallback={<SuspenseRouteFallback />}>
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
          <AppShell />
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
