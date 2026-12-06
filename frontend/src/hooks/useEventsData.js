import { useEffect, useState } from "react";
import { getAllEvents } from "../api/client";
import { OFFICIAL_COMPETITIONS_FALLBACK } from "../data/eventsData";

export function useEventsData() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAllEvents()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setEvents(list);
        setIsOfflineFallback(false);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        // Fallback keeps the official event catalog viewable even without a live API server,
        // while marking items so RegistrationForm will not create fake passes.
        setEvents(OFFICIAL_COMPETITIONS_FALLBACK);
        setIsOfflineFallback(true);
        setError("Live registration API is currently offline. Showing official event catalog.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { events, loading, error, isOfflineFallback };
}
