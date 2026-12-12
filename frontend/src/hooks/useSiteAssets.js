import { useEffect, useState } from "react";
import { apiClient, resolveBackendAssetUrl } from "../api/client";

/**
 * Site images/video uploaded through the Django admin (SiteMediaAsset).
 * Returns { key: url } — e.g. assets["hero-frame-01"], assets["hero-photo-01"].
 * Empty object until loaded / if the API is offline (callers fall back to
 * the bundled /public paths).
 */
export function useSiteAssets() {
  const [assets, setAssets] = useState(null);
  useEffect(() => {
    let active = true;
    apiClient
      .get("/site-assets/")
      .then(({ data }) => {
        if (!active || !data || typeof data !== "object") return;
        const resolved = {};
        Object.entries(data).forEach(([key, url]) => {
          resolved[key] = resolveBackendAssetUrl(url);
        });
        setAssets(resolved);
      })
      .catch(() => { if (active) setAssets({}); });
    return () => {
      active = false;
    };
  }, []);
  return assets;
}
