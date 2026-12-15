import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchCurrentSession,
  getCachedVisibilitySnapshot,
  getSiteConfigAndVisibility,
  getStoredToken,
  logoutSession,
  setStoredToken,
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [permissions, setPermissions] = useState({});
  const [scopedEventIds, setScopedEventIds] = useState(null);
  const [participant, setParticipant] = useState(null);
  const [registeredEventIds, setRegisteredEventIds] = useState([]);
  const [visibilityConfig, setVisibilityConfig] = useState(() => getCachedVisibilitySnapshot());
  const [authLoading, setAuthLoading] = useState(Boolean(getStoredToken()));

  const [heroAuthOpen, setHeroAuthOpen] = useState(false);
  const [heroAuthMode, setHeroAuthMode] = useState("register"); // "register" | "login"
  const [heroAuthCallback, setHeroAuthCallback] = useState(null);

  const applySessionPayload = useCallback((data) => {
    if (!data) return;
    if (data.token) {
      setStoredToken(data.token);
    }
    setUser(data.user || null);
    setRole(data.role || data.user?.role || "");
    setPermissions(data.permissions || {});
    setScopedEventIds(data.scoped_event_ids ?? null);
    setParticipant(data.participant || null);
    setRegisteredEventIds(Array.isArray(data.registered_event_ids) ? data.registered_event_ids : []);
  }, []);

  const clearSessionState = useCallback(() => {
    setStoredToken("");
    setUser(null);
    setRole("");
    setPermissions({});
    setScopedEventIds(null);
    setParticipant(null);
    setRegisteredEventIds([]);
  }, []);

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return null;
    }
    try {
      const data = await fetchCurrentSession();
      applySessionPayload(data);
      return data;
    } catch {
      clearSessionState();
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [applySessionPayload, clearSessionState]);

  const refreshVisibility = useCallback(async (forceRefresh = false) => {
    try {
      const snap = await getSiteConfigAndVisibility({
        forceRefresh,
        onBackgroundUpdate: (fresh) => {
          if (fresh) setVisibilityConfig(fresh);
        },
      });
      setVisibilityConfig(snap);
      return snap;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshSession();
    refreshVisibility();
  }, [refreshSession, refreshVisibility]);

  const openHeroAuthModal = useCallback(({ mode = "register", onAuthenticated = null } = {}) => {
    setHeroAuthMode(mode);
    setHeroAuthCallback(() => onAuthenticated);
    setHeroAuthOpen(true);
  }, []);

  const closeHeroAuthModal = useCallback(() => {
    setHeroAuthOpen(false);
    setHeroAuthCallback(null);
  }, []);

  const completeHeroAuth = useCallback(
    (sessionPayload) => {
      applySessionPayload(sessionPayload);
      const cb = heroAuthCallback;
      setHeroAuthCallback(null);
      if (typeof cb === "function") {
        cb(sessionPayload);
      }
    },
    [applySessionPayload, heroAuthCallback]
  );

  const markEventRegistered = useCallback((eventId) => {
    if (!eventId) return;
    setRegisteredEventIds((prev) =>
      prev.includes(Number(eventId)) ? prev : [...prev, Number(eventId)]
    );
  }, []);

  const logout = useCallback(async () => {
    await Promise.allSettled([
      logoutSession(),
      import("../utils/firebaseClient").then((m) => m.firebaseClientSignOut()),
    ]);
    clearSessionState();
  }, [clearSessionState]);

  const value = {
    user,
    role,
    permissions,
    scopedEventIds,
    participant,
    registeredEventIds,
    visibilityConfig,
    authLoading,
    isAuthenticated: Boolean(user),
    isParticipantAuthenticated: Boolean(participant),
    isTeacher: ["TEACHER", "COORDINATOR"].includes(role),
    isCoordinator: role === "COORDINATOR",
    isMainAdmin: role === "MAIN_ADMIN",
    isSubAdmin: role === "SUB_ADMIN",
    isStaff: ["MAIN_ADMIN", "SUB_ADMIN", "TEACHER", "COORDINATOR", "VOLUNTEER"].includes(role),
    heroAuthOpen,
    heroAuthMode,
    openHeroAuthModal,
    closeHeroAuthModal,
    completeHeroAuth,
    refreshSession,
    refreshVisibility,
    markEventRegistered,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
