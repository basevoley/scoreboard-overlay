import { useState } from 'react';

interface Props {
  src?: string;
  alt: string;
  className?: string;
}

// Ionicons "shield-outline" geometry (MIT). Drawn inline rather than loaded from a file so the
// fallback itself can never fail to load, and needs no network request.
const SHIELD_PATH =
  'M463.1,112.37C373.68,96.33,336.71,84.45,256,48,175.29,84.45,138.32,96.33,48.9,112.37,' +
  '32.7,369.13,240.58,457.79,256,464,271.42,457.79,479.3,369.13,463.1,112.37Z';

// Every panel draws the logo inside a white circle, whatever the theme, so the outline is a fixed
// mid-grey that reads on white; a theme colour (light text on a dark theme) would vanish there.
const SHIELD_STROKE = '#7f8c8d';
const SHIELD_FILL = '#ecf0f1';

function Shield({ alt, className }: { alt: string; className?: string }) {
  return (
    // The wide viewBox leaves padding so the shield sits inside the circle instead of touching it.
    <svg role="img" aria-label={alt} className={className} viewBox="-96 -96 704 704" xmlns="http://www.w3.org/2000/svg">
      <path
        d={SHIELD_PATH}
        style={{ fill: SHIELD_FILL, stroke: SHIELD_STROKE, strokeWidth: 32, strokeLinejoin: 'round', strokeLinecap: 'round' }}
      />
    </svg>
  );
}

/**
 * A team's club logo, or a generic shield when it has none or it cannot be loaded. Operators
 * type logo URLs by hand and some federations publish none, so a missing, dead or non-image URL
 * must never reach the broadcast as the browser's broken-image icon.
 *
 * The shield takes the same `className` as the image, so each panel sizes it the same way.
 */
export default function TeamLogo({ src, alt, className }: Props) {
  // Remember *which* URL failed rather than a boolean: a new URL (another match) gets a fresh
  // attempt with no effect or reset needed, while re-rendering with the same dead URL stays put.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = src?.trim();

  if (!url || url === failedUrl) return <Shield alt={alt} className={className} />;
  return <img src={url} alt={alt} className={className} onError={() => setFailedUrl(url)} />;
}
