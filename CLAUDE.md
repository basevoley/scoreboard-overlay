# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start           # Vite dev server at http://localhost:3001
npm run build       # Production build → build/ (two entry points)
npm test            # vitest run (once)
npm run test:watch  # vitest watch mode
npm run test:ui     # vitest visual UI
npx vitest run src/App.test.tsx  # Run a single test file
npx tsc --noEmit    # Type-check without building
```

Path alias: `@/` resolves to `src/`.

## Two entry points

This project builds two independent bundles from `vite.config.js`:

| Entry | Component | Purpose |
|---|---|---|
| `index.html` → `src/index.tsx` | `App.tsx` | OBS/broadcast overlay (operator-controlled) |
| `live.html` → `src/liveMain.tsx` | `SpectatorApp.tsx` | Public spectator scoreboard (read-only) |

Both are output to `build/`.

## Config architecture (RuntimeConfig → OverlaySetup → OverlayConfig)

Three config types in `src/types/config.ts`:

- **`RuntimeConfig`**: Live operator toggles sent frequently via `updateConfig` socket event. Controls which panels are visible, scoreboard type/position, etc. No branding data.
- **`OverlaySetup`**: Static broadcaster identity sent once at handshake (sponsors, social channels, subscribe CTA, theme tokens). Persists across operator reloads.
- **`OverlayConfig`**: The two merged — created by `mergeConfig()` in `useSocket.ts`. Runtime visibility flags + static branding data. This is what all panel components receive.

`mergeConfig()` deep-merges so that dynamic toggles (enabled, position) come from RuntimeConfig, while static content (sponsor URLs, social handles, theme) comes from OverlaySetup.

## useSocket vs useSpectatorSocket

- **`useSocket`** (`src/hooks/useSocket.ts`): Used by the main overlay. Handles full state (matchDetails, matchData, config, matchEvent). When no `?key=` URL param is present, skips Socket.IO and loads `src/mockData.ts` instead — sets `connectionStatus = 'no-connection'` and shows `DevControls` for manual panel toggling.
- **`useSpectatorSocket`** (`src/hooks/useSpectatorSocket.ts`): Used by `SpectatorApp`. Read-only — only tracks `matchDetails` + `matchData`. Requires `?key=` or renders a status page.

## OverlayContext and canvas scaling

`src/contexts/OverlayContext.tsx` wraps the entire app in a fixed `1920×1080` canvas that scales to fit any viewport via a CSS `scale()` transform. Components never need to know the actual screen size — they always lay out as if the canvas is `1920×1080`. Access via `useOverlay()`.

`connectionStatus` also lives in this context: `'disconnected' | 'connecting' | 'handshake-pending' | 'handshake-success' | 'no-connection'`.

## ScoreboardRouter pattern

`src/components/scoreboard/ScoreboardRouter.tsx` manages the two scoreboard variants (`Scoreboard` for `classic`, `VerticalTableScoreboard` for `vertical-table`). **Both variants stay in the DOM simultaneously** — the inactive one gets `enabled={false}` — so CSS transitions play smoothly when switching types. `ScoreboardRouter` also owns the **only** `useDropline()` call; the same timer/state is passed as props to both variants to prevent duplicate timers.

## Theme system

CSS variables are defined in `src/theme/theme.css` (`--ov-bg`, `--ov-primary`, `--ov-accent`, etc.). All components use `var(--ov-*)` — no hardcoded colors. `src/theme/tokens.ts` exports `applyTheme(theme: ThemeTokens)` which converts hex → HSL, derives alt colors (bg-alt, row-odd, row-even), and writes directly to `document.documentElement` style. Called by `useSocket` whenever `overlaySetup` arrives. Theme changes take effect instantly without any React rerender.

## Component visibility

`src/hooks/useComponentVisibility.ts` takes an `enabled` boolean and a fade duration. Returns `{ isVisible, animationClass }` — `isVisible` stays `true` during the fade-out so the component can animate off before unmounting, and `animationClass` is `'fade-in'`/`'fade-out'`. Panels with timers or infinite animations (`SponsorsPanel`, `SubscribeAnimation`) put their stateful content in an inner component that only mounts while `isVisible`, so nothing runs while hidden. Each overlay panel is wrapped in an `ErrorBoundary` so a broken panel doesn't interrupt the broadcast.

## Dev mode / mock data

Without a `?key=` query param, the main app loads `src/mockData.ts` (`initialMatchDetails`, `initialMatchData`, `initialRuntimeConfig`, `initialOverlaySetup`) and renders `DevControls` — a floating panel with buttons to toggle each overlay panel and trigger test events. This is the standard workflow for developing UI without a running socket server.

## matchEvent / dropline flow

`useDropline` (`src/hooks/useDropline.ts`) receives the latest `matchEvent` from the socket, parses it into `panelData` (icon + text lines), and manages a 5-second display timer. `ScoreboardRouter` owns this hook and passes `panelData`/`shouldAnimate` down to both scoreboard variants, which render `DroplinePanel` when active.

## Point effects (`triggerEffect` flow)

`PointEffect` (`src/components/effects/PointEffect.tsx`) plays what the control app asks for; it never watches the score. `useSocket` exposes the latest `triggerEffect` payload (`{ id, team, text?: { content, effect }, crowd, durationMs }`). Text and crowd belong to one celebration: a single state and timer (`durationMs`) clears both. The text effect id maps to a component through `textEffects.tsx` (`superman | explosion | pop | shooting | glitch | jumbotron | slam | laser | sonic | wave`; unknown ids fall back to `pop`). The crowd (`CrowdCheer`) uses the scoring team's colour, logo and name. In dev mode (`DevControls`) three buttons fire text+crowd, text-only and crowd-only celebrations.

## Seasonal theme (Christmas)

A temporary Christmas look, active Dec 1 – Jan 6 by the device's local date, switchable by the operator (`overlaySetup.season.mode`: `auto | on | off`, missing = `auto`). The spectator page (`live.html`) ignores the operator and follows the date only. Everything lives in `src/seasonal/christmas/`; plan and decisions in `../CHRISTMAS_THEME_PLAN.md`.

- **`useSeasonTheme(setup, { dateOnly })`** is the only caller of `applyTheme` and the only writer of `data-season="christmas"` on `<html>`. It re-checks the date hourly and on `visibilitychange`.
- **Palette is resolved in JS** (`resolveTheme` in `christmasTheme.ts`) before `applyTheme`, because inline styles beat CSS. The Christmas palette replaces only the tokens the operator did NOT customise (the tracker saves only non-default tokens). `applyTheme` clears all managed `--ov-*` variables first, so leaving the season restores the defaults.
- **Decoration is CSS** (`christmas.css`, all rules under `[data-season="christmas"]`). Components are CSS Modules (hashed classes), so they are targeted by `data-ov="..."` attributes: card kit (`card`, `card-alt`, `card-gradient`, `card-glass`), `scoreboard`, `scoreboard-row/-table`, `table-frame`, `dropline`, `live-header`, and hat anchors `logo-slot-md | -lg | -110 | -layer`. A new panel gets the look by taking one of these attributes.
- **React pieces**: `useIsChristmas()` (observes `data-season`), `ChristmasHolly` (corner sprig, art in `assets/holly.svg`), `ChristmasReindeer` (slides in on a `timeout` matchEvent). Hats are CSS `::after` on the anchors; the subscribe hat is a transparent layer that shares the logo's pulse (`LOGO_PULSE`).
- **Phone performance**: the overlay is rendered by the phone that also encodes the stream. Only gradients and one flipping background strip per surface; no blur, `backdrop-filter` or animated shadows. Not yet measured on the real device.
- **Removal**: delete `src/seasonal/christmas/`, the two `christmas.css` imports (`index.tsx`, `liveMain.tsx`), the `data-ov` attributes, the `ChristmasHolly`/hat-slot wrappers and the `useSeasonTheme` calls in `useSocket`/`useSpectatorSocket`.
- Dev: `DevControls` has Christmas auto/on/off buttons.
