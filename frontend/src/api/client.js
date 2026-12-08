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

// Site Config & Visibility
export async function getSiteConfigAndVisibility() {
  const response = await apiClient.get("/visibility/");
  return response.data;
}

// Participant & Staff Auth
export async function requestEmailOtp(payload) {
  const response = await apiClient.post("/auth/otp/request/", payload);
  return response.data;
}

export async function verifyEmailOtp(payload) {
  const response = await apiClient.post("/auth/otp/verify/", payload);
  return response.data;
}

export async function verifyFirebaseIdToken(payload) {
  const response = await apiClient.post("/auth/firebase/", payload);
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

export async function updateParticipantProfile(payload) {
  const response = await apiClient.patch("/participant/profile/", payload);
  return response.data;
}

// Public & Events APIs
export async function getAllEvents() {
  const response = await apiClient.get("/events/");
  return response.data;
}

export async function getEventsByDay(day) {
  const response = await apiClient.get(`/events/day/${day}/`);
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

export async function fetchMyRegistrations() {
  const response = await apiClient.get("/registrations/mine/");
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

export async function restoreRegistration(id, reason = "Restored by Main Admin") {
  const response = await apiClient.post(`/dashboard/registrations/${id}/restore/`, {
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

export async function fetchDashboardEvents() {
  const response = await apiClient.get("/dashboard/events/");
  return response.data;
}

export async function updateDashboardEvent(id, payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.patch(
    `/dashboard/events/${id}/`,
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function fetchDashboardGallery() {
  const response = await apiClient.get("/dashboard/gallery/");
  return response.data;
}

export async function uploadDashboardGallery(formData) {
  const response = await apiClient.post("/dashboard/gallery/", formData, {
    headers: { "Content-Type": undefined },
  });
  return response.data;
}

export async function updateDashboardGallery(id, formData) {
  const isMultipart = typeof FormData !== "undefined" && formData instanceof FormData;
  const response = await apiClient.patch(
    `/dashboard/gallery/${id}/`,
    formData,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function deleteDashboardGallery(id) {
  await apiClient.delete(`/dashboard/gallery/${id}/`);
}

export async function fetchDashboardSponsors() {
  const response = await apiClient.get("/dashboard/sponsors/");
  return response.data;
}

export async function createDashboardSponsor(payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.post(
    "/dashboard/sponsors/",
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function updateDashboardSponsor(id, payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.patch(
    `/dashboard/sponsors/${id}/`,
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function deleteDashboardSponsor(id) {
  await apiClient.delete(`/dashboard/sponsors/${id}/`);
}

export async function fetchDashboardSchedules() {
  const response = await apiClient.get("/dashboard/schedules/");
  return response.data;
}

export async function createDashboardSchedule(payload) {
  const response = await apiClient.post("/dashboard/schedules/", payload);
  return response.data;
}

export async function updateDashboardSchedule(id, payload) {
  const response = await apiClient.patch(`/dashboard/schedules/${id}/`, payload);
  return response.data;
}

export async function deleteDashboardSchedule(id) {
  await apiClient.delete(`/dashboard/schedules/${id}/`);
}

export async function fetchDashboardVisibility() {
  const response = await apiClient.get("/dashboard/visibility/");
  return response.data;
}

export async function updateDashboardVisibility(payload) {
  const isMultipart = typeof FormData !== "undefined" && payload instanceof FormData;
  const response = await apiClient.patch(
    "/dashboard/visibility/",
    payload,
    isMultipart ? { headers: { "Content-Type": undefined } } : undefined
  );
  return response.data;
}

export async function fetchDashboardRoles() {
  const response = await apiClient.get("/dashboard/roles/");
  return response.data;
}

export async function createStaffUser(payload) {
  const response = await apiClient.post("/dashboard/roles/", payload);
  return response.data;
}

export async function updateStaffUser(userId, payload) {
  const response = await apiClient.patch(`/dashboard/roles/${userId}/`, payload);
  return response.data;
}

export async function fetchAuditLogs() {
  const response = await apiClient.get("/dashboard/audit-logs/");
  return response.data;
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
