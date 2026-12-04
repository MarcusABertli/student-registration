import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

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
