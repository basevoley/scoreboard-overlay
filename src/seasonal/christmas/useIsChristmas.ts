import { useSyncExternalStore } from 'react';

const isChristmas = () => document.documentElement.dataset.season === 'christmas';

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });
  return () => observer.disconnect();
}

/**
 * Whether the Christmas look is on, read from the `data-season` attribute that useSeasonTheme owns.
 * Lets a decoration component react to the season without prop-drilling or a second source of truth.
 */
export function useIsChristmas(): boolean {
  return useSyncExternalStore(subscribe, isChristmas);
}
