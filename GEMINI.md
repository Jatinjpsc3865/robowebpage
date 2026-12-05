# ROBO-FOOTBALL Workspace Rules

1. Use `framer-motion` for all UI transitions, scroll reveals, spring physics, and 3D card tilts.
2. Animate ONLY GPU-composited properties (`transform`, `opacity`, `clip-path`). Never animate `width`, `height`, `top`, or `left`.
3. Use HTML5 `<canvas>` with `requestAnimationFrame` and proper `useEffect` cleanup for pitch and particle simulations.
4. Keep components modular inside `src/components/` so animations can be layered onto individual sections cleanly.
5. Support both desktop pointer events and mobile touch events (`onPointerDown`/`onPointerUp`) at 390px+ mobile viewports.
