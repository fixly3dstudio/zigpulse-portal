# ZigPulse — Feature Guide & User Handbook

**Product:** ZigPulse AI Marketing Intelligence Portal  
**Brand:** Zig by ComfortDelGro (CDG), Singapore  
**Designed & crafted by:** Harsai, Senior UI/UX Designer — ComfortDelGro Digital  
**Audience:** Zig Marketing Team

---

## What is ZigPulse?

ZigPulse is an internal AI-powered marketing intelligence portal built exclusively for the Zig taxi app team. It brings together competitor monitoring, event intelligence, campaign creation, media planning, and brand voice management in one unified workspace — so marketers can move faster, respond to real-world moments, and produce better creative work without switching between a dozen tools.

---

## Navigation Overview

The left sidebar organises all tools into three groups:

### INTEL — Know what's happening
| Page | What it does |
|---|---|
| **Dashboard** | Real-time overview of upcoming events, opportunities, and key metrics |
| **Opportunities** | AI-detected marketing moments ranked by score and urgency |
| **Events** | Full calendar of Singapore events — concerts, sports, festivals, F&B |

### STUDIO — Build and plan
| Page | What it does |
|---|---|
| **Campaigns** | Create and manage campaign projects with AI-generated briefs |
| **Creative** | AI copywriter — generate social posts, ad copy, and captions |
| **Competitors** | Live Instagram feed monitoring for Grab, GoJek, TADA, and Zig |
| **Budget** | Singapore OOH & digital media budget calculator with rate cards |
| **Calendar** | Visual monthly calendar of events and campaign milestones |

### BRAND — Define your voice
| Page | What it does |
|---|---|
| **Brand Voice** | AI-powered tone and messaging consistency tool |
| **Settings** | Configure AI models, Instagram session, theme, and API keys |

---

## Feature Details

---

### Dashboard

**Purpose:** Morning briefing screen — shows the most important information at a glance.

**What's on screen:**
- **KPI cards** — active campaigns, pending opportunities, upcoming events this week, and current season/weather indicator
- **Upcoming Events widget** — live-refreshing list of Singapore events sorted by date, with:
  - Date block with day/month
  - Colour-coded category badge (Music, Sports, F&B, etc.)
  - Venue and zone
  - Countdown ("in 3 days")
  - Opportunity score out of 100
  - **NEW** badge for events added since your last visit
  - Last refresh timestamp
- Auto-refreshes every 4 hours

**How to use:**
1. Open ZigPulse — Dashboard is your home screen
2. Check the NEW badge count on the Events widget to see what arrived since yesterday
3. Click any event to jump to the full Events page
4. Use the opportunity score to quickly prioritise which events to act on

---

### Opportunity Feed

**Purpose:** Surfaces the highest-value marketing moments for Zig — ranked by AI-computed opportunity score.

**What's on screen:**
- Cards for each opportunity with:
  - Title and description
  - Location (MRT zone, district)
  - Severity level (High / Medium / Low)
  - Category type (Weather, Event, Transport Disruption, etc.)
  - Score badge (0–100)
  - Suggested action prompt
- Filter by category and severity
- Sort by score or date

**How to use:**
1. Review high-score items first (80+) — these are time-sensitive
2. Use the suggested action as a starting prompt in Creative Studio
3. Link the opportunity to a campaign in Campaign Studio

---

### Events

**Purpose:** Full database of upcoming Singapore events relevant to Zig's marketing calendar.

**What's on screen:**
- Event list with full detail: name, venue, zone, dates, category, opportunity score
- Filter by category (Music, Sports, F&B, Nightlife, Cultural, etc.)
- Filter by zone (Central, North, East, West, etc.)
- Score-ranked view

**How to use:**
1. Browse events 2–4 weeks ahead to plan campaigns in advance
2. High-traffic events (concerts at Singapore Indoor Stadium, F1, etc.) = surge demand zones for Zig
3. Use event details as context when generating copy in Creative Studio

---

### Campaign Studio

**Purpose:** End-to-end campaign project management with AI brief generation.

**What's on screen:**
- Project cards — each campaign has a name, dates, status, and linked budget
- Create new campaign with AI-assisted brief:
  - Event context
  - Target audience
  - Key message
  - Suggested channels
- View all active, draft, and completed campaigns
- Each project can have a linked Media Budget plan

**How to use:**
1. Click **New Campaign** → fill in the event or occasion
2. Let AI generate the campaign brief — edit as needed
3. Save the campaign as a project
4. Go to **Budget** page → link the media plan to this campaign
5. Go to **Creative** page → generate copy for this campaign

---

### Creative Studio

**Purpose:** AI copywriter for social media, ads, push notifications, and in-app banners.

**What's on screen:**
- Input form: platform, tone, event context, call to action
- AI model selector (Claude, OpenAI, Gemini, or local Ollama)
- Generated copy with multiple variants
- One-click copy to clipboard

**Supported platforms:**
- Instagram caption
- Facebook post
- Push notification (short-form)
- In-app banner headline
- Google Display Ad copy
- TikTok caption

**How to use:**
1. Select the platform and tone (Bold & Energetic / Friendly / Professional)
2. Paste in the event or opportunity context
3. Click Generate — 3 variants are produced
4. Choose the best one, edit inline if needed
5. Copy to your social scheduling tool or ad platform

**AI Model notes:**
- **Claude (Anthropic)** — best for nuanced, brand-safe copy. Requires Claude API key in Settings.
- **OpenAI GPT** — strong general copywriter. Requires OpenAI API key.
- **Gemini** — Google's model, good for search-ad copy. Requires Google API key.
- **Ollama (Local)** — runs on your MacBook, no API key needed, fully private.

---

### Competitor Intelligence

**Purpose:** Monitor what Grab, GoJek, TADA, and Zig are posting on Instagram — updated every 4 hours.

**What's on screen:**
- Four brand panels: Grab, GoJek, TADA, Zig by CDG
- Each panel shows:
  - Brand logo (Google favicon)
  - Latest Instagram posts (images + captions)
  - Like and comment counts
  - Post timestamp
  - Source indicator: LIVE (with your session cookie) or CURATED (placeholder data)

**Live vs Curated data:**
- **Live:** Requires your Instagram `sessionid` cookie. Configure in Settings → Instagram Session.
- **Curated:** Keyword-matched placeholder images shown when live fetch is unavailable. Topics match each brand (e.g. Grab shows food/delivery imagery, Zig shows taxi/Singapore night imagery).

**Auto-refresh:**
- Data refreshes automatically every 4 hours
- Each panel shows the last fetch time and when next refresh will occur

**How to use:**
1. Set your Instagram session cookie in Settings (one-time setup) for live data
2. Monitor competitor post cadence — if Grab posts a promo, brief the team to respond within 24h
3. Use competitors' top-performing content themes as creative inspiration
4. Compare post frequency — a quiet week from a competitor may signal budget cuts

---

### Media Budget Calculator

**Purpose:** Plan and cost out a Singapore OOH + digital media campaign across 29 channels.

**Two modes:**

#### Smart Optimizer
- Enter your total budget, campaign duration (weeks), and marketing goal
- The optimizer automatically allocates budget across channels by CPM efficiency
- Goal presets:
  - **All Mediums** — balanced mix across everything
  - **Mass Awareness** — high-reach OOH (MRT, bus wraps, digital screens)
  - **Heartland Reach** — HDB estate media (lift doors, void deck, precinct screens)
  - **CBD Commuter** — office district (taxi tops, Raffles Place screens, street furniture)
  - **App Installs** — digital-first (Meta, Google UAC, TikTok, Spotify)
  - **Youth 18–35** — social-heavy (TikTok, Instagram, YouTube, Spotify)
  - **Trust & Credibility** — legacy media (Straits Times, CNA, radio)

#### Manual Builder
- Browse all 29 channels across 7 categories
- Set units and weeks per channel individually
- See live cost, impressions, and CPM update as you build

**29 channels covered:**

| Category | Channels |
|---|---|
| Transit OOH | Taxi door decal, Taxi headrest, Bus wrap, Bus stop shelter, MRT platform screen, MRT station lightbox, Airport T1/T2/T3 |
| Street Furniture | Citylight poster, LED street screen, Shopping mall atrium screen, Orchard Road LED pillar |
| HDB Residential | HDB lift door, HDB void deck banner, HDB precinct screen, Heartland mall digital |
| Digital Display | SPH digital network, CNA.sg display, Mothership.sg, Yahoo Singapore |
| Social Media | Instagram (Meta), Facebook (Meta), TikTok, YouTube, LinkedIn, Google UAC, Spotify audio |
| Print | Straits Times full page, Lianhe Zaobao full page |
| Broadcast | Channel 8 prime time, 938NOW radio spot, Cinema (GV/Shaw) |

**CPM colour coding:**
- Green (< S$3) — highly efficient
- Amber (S$3–S$8) — standard
- Red (> S$8) — premium / niche justified

**CDG-owned channels** (starred) have preferential rates:
- Taxi Door Decal — S$140/wk (CDG fleet)
- Taxi Headrest Screen — S$60/wk (CDG fleet)

**Vendors & Rate Card tab:**
- Lists every vendor providing each channel
- CDG-owned inventory shown first with a blue banner
- Estimated impression volumes and CPM benchmarks
- Useful for briefing media agencies or comparing quotes

**Link to Project:**
- Save your budget plan and attach it to a Campaign Studio project
- Linked plans appear when viewing the campaign

**AI Review:**
- Sends your full media plan to the configured AI model (Ollama by default)
- Returns a plain-English marketing critique and channel mix commentary

---

### Calendar

**Purpose:** Visual monthly view combining Singapore events and your campaign milestones.

**What's on screen:**
- Month grid with event dots
- Click any day to see events and campaigns scheduled
- Colour-coded by category

**How to use:**
1. Identify cluster dates where multiple events overlap — high-demand zones for Zig
2. Plan campaign go-live dates to lead events by 5–7 days
3. Cross-reference with the Opportunity Feed score for that date cluster

---

### Brand Voice

**Purpose:** Maintain consistency in Zig's tone of voice across all marketing output.

**What's on screen:**
- Brand voice profile editor
- Tone attributes (Energetic, Trustworthy, Local, etc.)
- AI-powered consistency checker — paste any copy and score it against Zig's voice
- Saved voice guidelines for the team

**How to use:**
1. Define Zig's brand voice attributes once (Senior Brand Manager task)
2. Before publishing any copy, paste it in and run a consistency check
3. Share the voice profile with the creative team as a brief reference

---

### Settings

**Purpose:** Configure all integrations and personal preferences.

**Sections:**

#### Theme
- Light, Dark, or System (follows macOS/Windows setting)

#### Data Sources
- Visual panel showing all data providers and their connection status:
  - ZigPulse (internal) — Live
  - Instagram — requires session cookie
  - Pollinations.ai — AI image generation (not used in current build)
  - NEA Singapore — weather data — Live
  - LTA DataMall — transport alerts — Curated
  - data.gov.sg — public events — Curated
  - Ticketmaster — concert ticketing data — Not wired

#### Ollama (Local AI)
- Enter your Ollama server URL (default: `http://localhost:11434`)
- Select which local model to use (fetched live from your Ollama installation)
- Test connection button

#### Brand Profile
- Company name, tagline, industry
- Used to personalise AI-generated copy

#### Instagram Session
- Paste your Instagram `sessionid` cookie here
- 4-step instructions to extract it from your browser
- Test Connection button
- Once saved, Competitor Intelligence will show live post data

#### About
- ZigPulse version and build info
- Phase 2 planned features
- Designer credit: **Designed & crafted by Harsai, Senior UI/UX Designer — ComfortDelGro Digital**

---

## Search

The top search bar works across everything:

| What you can search | Examples |
|---|---|
| Pages | "budget", "competitor", "creative" |
| Competitors | "grab", "gojek", "tada", "zig" |
| Events | "F1", "Taylor Swift", "Singapore Food Festival" |
| Opportunities | "rain", "CBD commuter", "peak hour" |
| Media channels | "MRT", "TikTok", "Straits Times", "taxi" |

**Keyboard shortcut:** `⌘K` opens search from anywhere.

Results are sorted: Pages → Competitors → Events → Opportunities → Media Channels.

---

## Setting Up for the First Time

1. **Sign in** — Enter credentials on the login page
2. **Set theme** — Settings → Theme → choose Light or Dark
3. **Configure Ollama** — If running locally: Settings → Ollama → enter URL, pick model
4. **Add API keys** — Settings → add Claude/OpenAI/Gemini key if you want cloud AI models
5. **Set Instagram session** — Settings → Instagram Session → follow the 4-step guide
6. **Check Competitor Intelligence** — Verify all 4 brand feeds are loading
7. **Review Dashboard** — Check events widget is showing upcoming events with correct dates
8. **Create first campaign** — Campaign Studio → New Campaign → use AI brief

---

## Tips for the Marketing Team

- **Monday morning:** Open Dashboard → check NEW events badge → review Opportunity Feed
- **Campaign planning:** Budget Calculator → Smart Optimizer → link to Campaign → generate Creative
- **Competitor response:** Competitor Intelligence → spot a Grab promo → Creative Studio → draft counter-copy within the hour
- **Media agency briefs:** Budget → Vendors tab → export the rate card breakdown for RFQ
- **Brand consistency:** Always run final copy through Brand Voice checker before sending to design

---

## Planned Features (Phase 2)

- Direct social media publishing (post to Instagram/Facebook from within ZigPulse)
- Real-time NEA weather radar integration with demand surge prediction
- WhatsApp / Telegram broadcast campaign builder
- A/B copy variant performance tracking
- Automated competitor post alerts (push notification when Grab posts)
- Canva / Adobe Express design template integration

---

*This guide covers ZigPulse v0.1.0. Update when new features are released.*
