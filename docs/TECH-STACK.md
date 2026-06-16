# ZigPulse — Technical Architecture & AI Stack

**Version:** 0.1.0  
**Built for:** ComfortDelGro Digital — Zig Taxi App  
**Designed & crafted by:** Harsai, Senior UI/UX Designer  
**Stack Date:** June 2026

---

## 1. Runtime & Framework

| Layer | Technology | Version | Notes |
|---|---|---|---|
| Framework | Next.js | 16.2.6 | App Router, Turbopack bundler |
| Language | TypeScript | 6.0.3 | Strict mode, `noEmit` enforced |
| Runtime | Node.js | 20+ | Server-side API routes |
| React | React / React DOM | 19.2.4 | Concurrent features enabled |
| Package Manager | npm | — | `package-lock.json` committed |

**App Router structure:** All pages live under `app/` as `page.tsx`. API routes are `app/api/*/route.ts`. Layouts use `layout.tsx` with nested segment support.

---

## 2. Frontend Stack

### UI & Styling
| Package | Version | Purpose |
|---|---|---|
| Tailwind CSS | v4 | Utility-first CSS, PostCSS plugin |
| tw-animate-css | 1.4.0 | Tailwind animation utilities |
| shadcn/ui | 4.8.3 | Component primitives |
| Base UI (Radix) | 1.5.0 | Accessible headless components |
| class-variance-authority | 0.7.1 | Variant-based class management |
| clsx + tailwind-merge | — | Conditional class merging via `cn()` |
| LightningCSS | 1.32.0 | CSS transform & minification |

### Animation
| Package | Version | Purpose |
|---|---|---|
| Framer Motion | 12.40.0 | Page transitions, `AnimatePresence`, spring physics |

All interactive components use Framer Motion for enter/exit animation. Global CSS in `app/globals.css` adds spring transitions to all buttons, inputs, and links.

### Icons
| Package | Version | Purpose |
|---|---|---|
| Lucide React | 1.17.0 | Icon system (1,200+ icons) |

Brand logos (Grab, GoJek, TADA, Zig) are sourced from the Google favicon service and proxied through `/api/image-proxy`.

### Charts & Data Viz
| Package | Version | Purpose |
|---|---|---|
| Recharts | 3.8.1 | Bar/line/area charts in Analytics |

### Theme
| Package | Version | Purpose |
|---|---|---|
| next-themes | 0.4.6 | Light / Dark / System theme toggle |

---

## 3. AI Model Stack

ZigPulse is a **multi-model AI system**. Different tasks are routed to the most appropriate model.

### 3.1 Anthropic Claude SDK
```
@anthropic-ai/sdk: ^0.100.1
```
- Used for: High-quality campaign copywriting, brand voice generation, structured marketing outputs
- API key: Stored in `localStorage` key `ANTHROPIC_API_KEY` → forwarded from client to `/api/creative/generate` and `/api/campaign/generate`
- Model IDs configurable in Settings → defaults to `claude-sonnet-4-6`

### 3.2 OpenAI SDK
```
openai: ^6.42.0
```
- Used for: Alternative copywriting model, campaign generation fallback
- API key: Stored in `localStorage` key `OPENAI_API_KEY`
- Compatible with any OpenAI-spec endpoint (OpenRouter, Together AI, etc.)

### 3.3 Google Generative AI
```
@google/generative-ai: ^0.24.1
```
- Used for: Gemini model support as a third copywriting option
- API key: Stored in `localStorage` key `GOOGLE_API_KEY`

### 3.4 Ollama (Local LLM)
- **Endpoint:** `http://localhost:11434/api/chat`
- **Model:** Configurable in Settings → stored in `localStorage` key `OLLAMA_MODEL`
- **Used for:**
  - Media Budget AI Review (sends full budget plan, returns marketing commentary)
  - Brand Voice analysis
  - Any task the user prefers to run locally (no API key needed)
- **No image generation** — Ollama is text-only in this portal
- Model list is fetched live from `http://localhost:11434/api/tags` on Settings load

### AI Routing Logic
```
User triggers AI action
    → Check which model is selected in Settings
    → If Ollama selected → POST http://localhost:11434/api/chat (local)
    → If Claude selected → POST /api/creative/generate or /api/campaign/generate
                           → Server uses ANTHROPIC_API_KEY from request header
    → If OpenAI selected → Same server route, different SDK client
    → If Gemini selected → Google Generative AI client
```

---

## 4. Data Sources

### Live / Real-time
| Source | Type | Endpoint / Method | Refresh |
|---|---|---|---|
| Instagram | Social media scraping | `/api/instagram` server route | Every 4 hours |
| NEA Singapore | Weather API | External REST | On demand |
| LTA DataMall | Transport disruptions | External REST | On demand |
| data.gov.sg | Public events dataset | External REST | On demand |

### Curated / Static
| Source | Type | File |
|---|---|---|
| Singapore Events | JSON seed data | `lib/static-data.ts` → `STATIC_EVENTS[]` |
| Opportunities | AI-generated seeds | `lib/static-data.ts` → `STATIC_OPPORTUNITIES[]` |
| Media Rate Cards | Manually researched | `lib/media-rates.ts` → `MEDIA_CHANNELS[]` |

### Instagram Data Pipeline
```
Client (competitor-intelligence page)
    → reads INSTAGRAM_SESSION_ID from localStorage
    → GET /api/instagram?handle={handle}&_session={sessionId}
    
Server route (app/api/instagram/route.ts)
    → checks 4-hour in-memory Map cache
    → if miss: tries 3 scrape methods:
        1. Profile HTML embedded JSON (window._sharedData / script[type=application/json])
        2. instagram.com/api/v1/users/web_profile_info?username={handle}
        3. instagram.com/{handle}/?__a=1 (legacy)
    → attaches Cookie: sessionid={id} to all requests
    → on failure: falls back to loremflickr curated images
    → returns { posts[], source: 'live'|'curated', fetchedAt, nextRefresh, cached }
```

### Image Proxy
- **Route:** `app/api/image-proxy/route.ts`
- **Purpose:** Bypass CORS for external images (Instagram, Google favicons, loremflickr)
- **Usage:** `<img src={`/api/image-proxy?url=${encodeURIComponent(externalUrl)}`} />`

---

## 5. State Management

ZigPulse uses **localStorage-based persistence** — no server-side database for user state.

| Key | Type | Contents |
|---|---|---|
| `zp_auth` | string | Auth token (login guard) |
| `zp_campaigns` | JSON | Campaign Studio projects array |
| `zp_campaign_budgets` | JSON | Media budget plans linked to campaigns |
| `zp_seen_event_ids` | JSON | Array of event IDs user has seen (NEW badge tracking) |
| `INSTAGRAM_SESSION_ID` | string | Instagram session cookie for live data |
| `ANTHROPIC_API_KEY` | string | Claude API key |
| `OPENAI_API_KEY` | string | OpenAI API key |
| `GOOGLE_API_KEY` | string | Gemini API key |
| `OLLAMA_MODEL` | string | Selected local Ollama model name |
| `zigpulse_refresh` | timestamp | Last events refresh timestamp |

---

## 6. API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/campaign/generate` | POST | AI campaign copy generation (Claude/OpenAI/Gemini) |
| `/api/creative/generate` | POST | AI creative studio copywriting |
| `/api/instagram` | GET | Instagram post scraper with 4h cache |
| `/api/image-proxy` | GET | CORS-bypassing image proxy |
| `/api/test-key` | POST | API key validation endpoint |

---

## 7. Performance & Caching

| Layer | Strategy | TTL |
|---|---|---|
| Instagram API | In-memory `Map` on server | 4 hours |
| Event auto-refresh | `setInterval` on client | 4 hours |
| Competitor refresh | `setInterval` on client | 4 hours |
| Static data | Module-level constants | Build time (never expires) |
| Images | Browser cache via `Cache-Control` | Default browser |

---

## 8. Authentication

- Simple localStorage token guard (`zp_auth`)
- `components/AuthGuard.tsx` wraps all authenticated routes in `app/layout.tsx`
- Login page: `app/login/page.tsx` — renders immediately, no network round-trip
- No JWT, no session server — intentional for internal tool simplicity

---

## 9. Deployment

| Target | Platform | Config |
|---|---|---|
| Production | Railway | `railway.json` — `npm run start:prod` |
| Development | Local | `npm run dev` → port 3000, Turbopack |
| Build | Next.js | `next build` → `.next/` output |

Environment variables required in production:
```
INSTAGRAM_SESSION_ID    # Optional: Instagram session cookie for live data
```

All AI API keys are **client-side only** (localStorage) — they never touch the server environment.

---

## 10. Code Quality

- TypeScript strict mode — `npx tsc --noEmit` run before every deploy
- No ESLint rule suppressions
- No `any` types in business logic
- All external image URLs proxied (no mixed-content warnings)
- `prefers-reduced-motion` respected globally in CSS

---

*Document maintained alongside the codebase. Update when adding new models, routes, or data sources.*
