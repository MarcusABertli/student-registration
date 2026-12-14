const EMPTY_SITE_ASSETS = {};

/**
 * Legacy site-asset hook kept as an empty map so bundled/static media
 * resolves without querying the removed /site-assets/ endpoint.
 */
export function useSiteAssets() {
  return EMPTY_SITE_ASSETS;
}
