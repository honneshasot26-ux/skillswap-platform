# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Tagline:** Teach What You Know. Learn What You Love.  
**Official Roll Number:** `2601030101`

SkillSwap is a peer-to-peer skill exchange and time-credit marketplace designed for student and campus communities. Members start with 10 time credits, spend credits to book 1-on-1 mentoring sessions, and earn credits by teaching peers—backed by an atomic, strictly reconciled LocalStorage ledger.

## Features

- **Personalized Dashboard & Analytics**: Live credit balance, session counts, Recharts visualizations (credit flow & category distribution), mentor leaderboard, personalized recommendations, and prominent Roll Number badge (`ROLL NUMBER: 2601030101`).
- **Demo Member Switcher**: Switch instantaneously between 5 demo members (`Aarav Sharma`, `Priya Verma`, `Rohan Mehta`, `Ananya Singh`, `Kabir Malhotra`) with independent wallets, sessions, and mentoring desks.
- **Skill Marketplace**: 13 realistic peer skill offers across 8 categories (`Programming`, `Design`, `Languages`, `Music`, `Academics`, `Communication`, `Business`, `Productivity`), dynamic search by skill or mentor, category & level filters, 4-way sorting, and `FULLY BOOKED` enforcement.
- **Credit Wallet & Ledger**: Strict ledger reconciliation (`Balance = 10 + Sum of Booking/Refund/Earning entries`), filterable transaction history, and CSV export.
- **Session Booking Engine**: Enforces insufficient credits, occupied slots, past sessions, maximum 3 active bookings, interval overlap (`newStart < existingEnd && existingStart < newEnd`), self-booking prevention, and dynamic `SS-2026-XXXXX` booking IDs.
- **My Sessions**: Status tabs (`All`, `Upcoming`, `Completed`, `Cancelled`), calendar schedule view, time-based cancellation refunds (`100%` if `>= 2h` before start; `Math.floor(cost * 0.5)` if `< 2h`), and 1–5 star ratings for completed sessions.
- **Mentor Desk**: Create validated skill offers with future slots, inspect incoming learner bookings sorted chronologically, and release mentor earnings strictly when a session is marked Completed after its start time.
- **Persistence & QA Utilities**: Full LocalStorage persistence across refreshes, Reset Demo Data confirmation modal, Light/Dark mode toggle, and a Session Time Simulator for testing time-gated workflows.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Routing**: React Router (`react-router-dom`)
- **Styling**: Tailwind CSS v4
- **Icons & Charts**: Lucide React, Recharts
- **Persistence**: Browser `localStorage` via centralized service layer (`src/services/skillSwapService.ts`)

## Installation & Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npm run build
npm run preview
```

## Vercel Deployment Instructions

1. Push this repository to GitHub.
2. Import the project in the Vercel dashboard.
3. Keep the default Vite framework preset (`Build Command: npm run build`, `Output Directory: dist`).
4. `vercel.json` is included in the project root to rewrite all SPA routes (`/(.*)`) to `/index.html` so refreshing any route works cleanly.
5. Deploy — no environment variables, API keys, or external databases are required.

## AI Tools Used

- Built with Google AI Studio coding assistance for architecture, TypeScript business logic, UI components, and generated portrait/editorial assets.

## Known Limitations

- Persistence is scoped to the current browser via `localStorage` (no cross-device cloud sync or multi-user backend).
- No real authentication is enabled by design; member switching is handled via the demo member dropdown.
