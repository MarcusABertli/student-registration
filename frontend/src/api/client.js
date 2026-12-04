import axios from "axios";

const RAW_API_BASE =
  import.meta.env.VITE_API_BASE_URL || "/api";

const isLocalHost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

// Route through Vite's /api proxy on public/tunnel hosts instead of calling visitor's own loopback
const API_BASE_URL =
  !isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(RAW_API_BASE)
    ? "/api"
    : RAW_API_BASE;

export function resolveBackendAssetUrl(url) {
  if (!url || typeof window === "undefined") return url;
  if (!isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url)) {
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, "");
  }
  return url;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function getAllEvents() {
  const response = await apiClient.get("/events/");
  return response.data;
}

export async function getEventsByDay(day) {
  const response = await apiClient.get(`/events/day/${day}/`);
  return response.data;
}

export async function getEventById(eventId) {
  const response = await apiClient.get(`/events/${eventId}/`);
  return response.data;
}

export async function registerForEvent(payload) {
  const response = await apiClient.post("/registrations/", payload);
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
