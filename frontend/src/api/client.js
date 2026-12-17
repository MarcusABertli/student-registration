import axios from "axios";

const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

const isLocalHost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_BASE_URL =
  !isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(RAW_API_BASE)
    ? "/api"
    : RAW_API_BASE;

export const AUTH_TOKEN_STORAGE_KEY = "vb27_auth_token";

export function getStoredToken() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || "";
}

export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
}

export function resolveBackendAssetUrl(url) {
  if (!url || typeof window === "undefined") return url;
  if (!isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url)) {
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, "");
  }
  return url;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const VISIBILITY_CACHE_KEY = "vb27_visibility_cache_v1";
const VISIBILITY_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes
const VISIBILITY_BG_STALE_MS = 15 * 1000; // background refresh if cached entry is >15s old

let visibilityMemCache = null;
let visibilityInFlight = null;

function readVisibilityCache() {
  if (visibilityMemCache && visibilityMemCache.data) {
    return visibilityMemCache;
  }
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(VISIBILITY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && Number.isFinite(parsed.fetchedAt)) {
      visibilityMemCache = parsed;
      return parsed;
    }
  } catch {
    // Ignore storage parse errors
  }
  return null;
}

function writeVisibilityCache(data) {
  const entry = { data, fetchedAt: Date.now() };
  visibilityMemCache = entry;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(VISIBILITY_CACHE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }
  }
  return entry;
}

export function getCachedVisibilitySnapshot() {
  const cached = readVisibilityCache();
  if (!cached) return null;
  if (Date.now() - cached.fetchedAt >= VISIBILITY_CACHE_TTL_MS) return null;
  return cached.data;
}

export function invalidateVisibilityCache() {
  visibilityMemCache = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(VISIBILITY_CACHE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

function fetchVisibilityFromNetwork() {
  if (!visibilityInFlight) {
    visibilityInFlight = apiClient
      .get("/visibility/")
      .then((response) => {
        writeVisibilityCache(response.data);
        return response.data;
      })
      .finally(() => {
        visibilityInFlight = null;
      });
  }
  return visibilityInFlight;
}

// Site Config & Visibility (in-memory + sessionStorage TTL cache with background refresh)
export async function getSiteConfigAndVisibility(options = {}) {
  const { forceRefresh = false, onBackgroundUpdate } = options;
  if (!forceRefresh) {
    const cached = readVisibilityCache();
    if (cached) {
      const age = Date.now() - cached.fetchedAt;
      if (age < VISIBILITY_CACHE_TTL_MS) {
        if (age >= VISIBILITY_BG_STALE_MS) {
          fetchVisibilityFromNetwork()
            .then((fresh) => {
              onBackgroundUpdate?.(fresh);
            })
            .catch(() => {});
        }
        return cached.data;
      }
    }
  }
  return fetchVisibilityFromNetwork();
}

// Participant & Staff Auth
export async function verifyFirebaseIdToken(payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.post(
    "/auth/firebase/",
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function staffLogin(payload) {
  const response = await apiClient.post("/auth/login/", payload);
  return response.data;
}

export async function logoutSession() {
  try {
    await apiClient.post("/auth/logout/");
  } finally {
    setStoredToken("");
  }
}

export async function fetchCurrentSession() {
  const response = await apiClient.get("/auth/me/");
  return response.data;
}

// Public & Events APIs
export async function getAllEvents() {
  const response = await apiClient.get("/events/");
  return response.data;
}

export async function getEventById(eventIdOrSlug) {
  const response = await apiClient.get(`/events/${encodeURIComponent(eventIdOrSlug)}/`);
  return response.data;
}

export async function fetchPublicGallery(params = {}) {
  const response = await apiClient.get("/gallery/", { params });
  return response.data;
}

export async function fetchPublicLeaderboard() {
  const response = await apiClient.get("/leaderboard/");
  return response.data;
}

export async function fetchPublicWinners(params = {}) {
  const response = await apiClient.get("/winners/", { params });
  return response.data;
}

export async function fetchPublicSponsors() {
  const response = await apiClient.get("/sponsors/");
  return response.data;
}

export async function fetchPublicSchedules() {
  const response = await apiClient.get("/schedules/");
  return response.data;
}

export async function sendContactMessage(payload) {
  const response = await apiClient.post("/contact/", payload);
  return response.data;
}

// Registrations & Tickets
export async function registerForEvent(payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.post(
    "/registrations/",
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function getTicketById(ticketId) {
  const response = await apiClient.get(`/tickets/${encodeURIComponent(ticketId)}/`);
  return response.data;
}

export function getTicketPdfUrl(ticketId) {
  const base = API_BASE_URL.replace(/\/$/, "");
  return `${base}/tickets/${encodeURIComponent(ticketId)}/pdf/`;
}

// Role-Based Teacher & Admin Dashboard APIs
export async function fetchDashboardOverview() {
  const response = await apiClient.get("/dashboard/overview/");
  return response.data;
}

export async function fetchDashboardRegistrations(params = {}) {
  const response = await apiClient.get("/dashboard/registrations/", { params });
  return response.data;
}

export async function updateDashboardRegistration(id, payload) {
  const response = await apiClient.patch(`/dashboard/registrations/${id}/`, payload);
  return response.data;
}

export async function softDeleteRegistration(id, reason) {
  const response = await apiClient.post(`/dashboard/registrations/${id}/soft-delete/`, {
    reason,
  });
  return response.data;
}

export async function downloadDashboardExport(format, params = {}) {
  const endpoint =
    format === "xlsx"
      ? "/dashboard/registrations/export/xlsx/"
      : "/dashboard/registrations/export/csv/";
  const response = await apiClient.get(endpoint, {
    params,
    responseType: "blob",
  });
  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  const ext = format === "xlsx" ? "xlsx" : "csv";
  link.setAttribute("download", `vibranza27_registrations.${ext}`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(blobUrl);
}

export async function spotRegisterParticipant(payload) {
  const response = await apiClient.post("/registrations/spot/", payload);
  return response.data;
}

export async function verifyAttendanceQr(payload) {
  const response = await apiClient.post("/attendance/verify-qr/", payload);
  return response.data;
}

export async function markAttendanceQr(payload) {
  const response = await apiClient.post("/attendance/mark/", payload);
  return response.data;
}

export async function fetchAttendanceRecords(params = {}) {
  const response = await apiClient.get("/attendance/records/", { params });
  return response.data;
}
