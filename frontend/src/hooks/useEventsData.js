import { useEffect, useState } from "react";
import { getAllEvents } from "../api/client";

export function useEventsData() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAllEvents()
      .then((data) => {
        if (!active) return;
        setEvents(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        setError("Could not reach the fest API server on port 8000.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { events, loading, error };
}
