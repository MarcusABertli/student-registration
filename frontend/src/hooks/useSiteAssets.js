import { useEffect, useState } from "react";
import { apiClient, resolveBackendAssetUrl } from "../api/client";

let cachedAssets = null;
let inFlightAssetsPromise = null;

function loadSiteAssetsOnce() {
  if (cachedAssets) return Promise.resolve(cachedAssets);
  if (!inFlightAssetsPromise) {
    inFlightAssetsPromise = apiClient
      .get("/site-assets/")
      .then(({ data }) => {
        const resolved = {};
        if (data && typeof data === "object") {
          Object.entries(data).forEach(([key, url]) => {
            resolved[key] = resolveBackendAssetUrl(url);
          });
        }
        cachedAssets = resolved;
        return resolved;
      })
      .catch(() => {
        cachedAssets = {};
        return cachedAssets;
      })
      .finally(() => {
        inFlightAssetsPromise = null;
      });
  }
  return inFlightAssetsPromise;
}

/**
 * Site images/video uploaded through the Django admin (SiteMediaAsset).
 * Shares one cached fetch across the app and falls back to {} when offline.
 */
export function useSiteAssets() {
  const [assets, setAssets] = useState(cachedAssets);
  useEffect(() => {
    if (cachedAssets) {
      setAssets(cachedAssets);
      return undefined;
    }
    let active = true;
    loadSiteAssetsOnce().then((resolved) => {
      if (active) setAssets(resolved);
    });
    return () => {
      active = false;
    };
  }, []);
  return assets;
}
