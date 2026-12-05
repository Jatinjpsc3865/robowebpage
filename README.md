# ROBO-FOOTBALL (4WD RC Arena Showdown)

Esports broadcast invitation web application for **ROBO-FOOTBALL**, a 3-day college Techfest 4WD RC soccer event featuring 1v1 & 2v2 Open Play and a 16-Squad Knockout Tournament.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Framer Motion**
- **Lucide React**

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

- `GEMINI.md` — Animation, canvas, modular component, and pointer/touch guidelines
- `src/components/BroadcastTicker.tsx` — Sticky broadcast LED status marquee
- `src/components/HeroArena.tsx` — Full-viewport pitch HUD hero, WhatsApp invite, and `.ics` calendar reminder
- `src/components/WalkInProtocol.tsx` — 3-step IRL walk-in registration guide and pre-match checklist
- `src/components/ControllerRig.tsx` — Interactive landscape phone controller & 4WD chassis PWM telemetry schematic
- `src/components/ScheduleAndRules.tsx` — 3-day schedule tabs, venue pin, and official arena rules
