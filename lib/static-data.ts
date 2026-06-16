import type { Opportunity, Event, WeatherDay, WeatherSummary, TransportAlert } from './types'

const y = 2026
const d = (month: number, day: number) => new Date(y, month, day).toISOString()
const now = new Date().toISOString()

// ─────────────────────────────────────────────────────────────────────────────
// OPPORTUNITIES  (June – Nov 2026)
// ─────────────────────────────────────────────────────────────────────────────

export const STATIC_OPPORTUNITIES: Opportunity[] = [
  // ── June ──
  {
    id: 'opp-ndp-prep',      type: 'EVENT',     severity: 'HIGH',     score: 82,  confidence: 90,
    title: 'National Day Parade Prep & Ticketing',
    reasons: ['NDP rehearsals begin Jul — early demand surge', 'Road closures drive taxi demand'],
    suggestedCampaign: 'Launch "Book Your NDP Ride" push notification targeting CBD & Marina Bay commuters',
    potentialReach: 180000, location: 'Marina Bay', startDate: d(5, 10), expiresAt: d(7, 9), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-gsale',         type: 'EVENT',     severity: 'MEDIUM',   score: 74,  confidence: 85,
    title: 'Great Singapore Sale — Islandwide Shopping',
    reasons: ['GSS runs June–July, footfall +30% in malls', 'Late-night shopping trips spike'],
    suggestedCampaign: 'Promote "Shop & Ride" deals with discount codes for GSS shoppers',
    potentialReach: 320000, location: 'Orchard Road / malls', startDate: d(5, 1), expiresAt: d(6, 31), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-jazz',          type: 'EVENT',     severity: 'MEDIUM',   score: 70,  confidence: 80,
    title: 'Singapore Jazz Festival — Esplanade',
    reasons: ['International artists, sold-out nights', 'Post-concert late rides 10pm–1am'],
    suggestedCampaign: 'Target Esplanade-area late-night riders with "Safe Ride Home" campaign',
    potentialReach: 45000,  location: 'Esplanade', startDate: d(5, 19), expiresAt: d(5, 22), createdAt: now, dismissed: false,
  },
  // ── July ──
  {
    id: 'opp-nba',           type: 'EVENT',     severity: 'CRITICAL', score: 95,  confidence: 95,
    title: 'NBA Pre-Season Game — Indoor Stadium',
    reasons: ['15,000-seat sold-out venue', 'Kallang area demand spike post-game', 'Tourist influx — hotel pickups surge'],
    suggestedCampaign: 'Push "Kallang Ride Ready" campaign 2hrs before tip-off — surge pricing alert',
    potentialReach: 55000,  location: 'Kallang', startDate: d(6, 11), expiresAt: d(6, 12), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-foodfest',      type: 'EVENT',     severity: 'MEDIUM',   score: 72,  confidence: 82,
    title: 'Singapore Food Festival — Clarke Quay',
    reasons: ['Top food tourism event', 'Clarke Quay & CBD restaurant demand surge', 'Weekend evenings peak'],
    suggestedCampaign: 'Target foodie segments with "Dine & Ride" evening push notifications',
    potentialReach: 95000,  location: 'Clarke Quay', startDate: d(6, 4), expiresAt: d(6, 13), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-weather-jun',   type: 'WEATHER',   severity: 'HIGH',     score: 80,  confidence: 88,
    title: 'SW Monsoon Onset — Afternoon Thunderstorms',
    reasons: ['SW monsoon begins June', 'Afternoon thunderstorms drive taxi demand +35%', 'Airport pickups surge during delays'],
    suggestedCampaign: 'Activate weather-triggered push: "Raining? Your ride is 3 min away"',
    potentialReach: 500000, location: 'Islandwide', startDate: d(5, 10), expiresAt: d(6, 30), createdAt: now, dismissed: false,
  },
  // ── August ──
  {
    id: 'opp-ndp',           type: 'HOLIDAY',   severity: 'CRITICAL', score: 99,  confidence: 99,
    title: 'National Day Parade — 9 August',
    reasons: ['Highest ridership day of the year', 'All zones active — 250k+ pax', 'Road closures around Marina Bay till midnight'],
    suggestedCampaign: 'All-hands campaign: "Celebrate SG61 — Your Ride Awaits". Surge pre-booking promos.',
    potentialReach: 650000, location: 'Marina Bay / Islandwide', startDate: d(7, 9), expiresAt: d(7, 9), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-ndp-rehear',    type: 'EVENT',     severity: 'HIGH',     score: 85,  confidence: 90,
    title: 'NDP Rehearsals (Aug 1 & 8)',
    reasons: ['Full dress rehearsals open to public', 'Marina Bay road closures 3–11pm both days', 'NDP-level demand expected'],
    suggestedCampaign: 'Promote advance booking for NDP rehearsal nights — "Avoid the chaos, pre-book now"',
    potentialReach: 200000, location: 'Marina Bay', startDate: d(7, 1), expiresAt: d(7, 8), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-hari-raya',     type: 'HOLIDAY',   severity: 'MEDIUM',   score: 68,  confidence: 78,
    title: 'Hari Raya Haji — Public Holiday',
    reasons: ['Mosques and family gatherings island-wide', 'Geylang Serai, Jurong West, Woodlands hubs active', 'Morning prayer rush 6–9am'],
    suggestedCampaign: 'Target Geylang Serai & western zones: "Celebrate with Family — Comfortable Rides All Day"',
    potentialReach: 180000, location: 'Islandwide', startDate: d(7, 20), expiresAt: d(7, 20), createdAt: now, dismissed: false,
  },
  // ── September ──
  {
    id: 'opp-f1',            type: 'EVENT',     severity: 'CRITICAL', score: 99,  confidence: 99,
    title: 'F1 Singapore Grand Prix — Night Race',
    reasons: ['250k+ attendees over 3 days', 'Night race ends ~11pm — massive post-race demand', 'CBD/Marina Bay road closures from Sep 10'],
    suggestedCampaign: 'Premium "F1 Race Night Ride" campaign — partner with hospitality, pre-book surge response',
    potentialReach: 750000, location: 'Marina Bay Circuit', startDate: d(8, 18), expiresAt: d(8, 20), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-mid-autumn',    type: 'HOLIDAY',   severity: 'MEDIUM',   score: 65,  confidence: 75,
    title: 'Mid-Autumn Festival — Gardens by the Bay',
    reasons: ['Lantern walks at Gardens by the Bay', 'Chinatown & East Coast family gatherings', 'Evening footfall surge 6–10pm'],
    suggestedCampaign: 'Push "Lantern Night Rides" to families in Chinatown, East Coast, Jurong zones',
    potentialReach: 140000, location: 'Gardens by the Bay / Chinatown', startDate: d(8, 29), expiresAt: d(8, 29), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-flash-flood',   type: 'WEATHER',   severity: 'CRITICAL', score: 88,  confidence: 92,
    title: 'Flash Flood Alert — Orchard / CBD',
    reasons: ['Heavy Sept rains — flash flood warnings for Orchard', 'Taxi demand +60% during red-level rain', 'MRT disruptions compound demand'],
    suggestedCampaign: 'Real-time weather push: "Flash floods in Orchard — skip the rain, book now"',
    potentialReach: 420000, location: 'Orchard / Somerset / CBD', startDate: d(8, 3), expiresAt: d(8, 10), createdAt: now, dismissed: false,
  },
  // ── October ──
  {
    id: 'opp-halloween',     type: 'EVENT',     severity: 'CRITICAL', score: 90,  confidence: 93,
    title: 'Halloween Horror Nights — Resorts World Sentosa',
    reasons: ['Annual RWS event — 8 nights, sold-out nightly', 'Late-night demand 11pm–2am spikes', 'No direct MRT to RWS post-midnight'],
    suggestedCampaign: 'Target RWS visitors: "Your horror ride home — CDG waits at Gate 1" post-event push',
    potentialReach: 280000, location: 'Resorts World Sentosa', startDate: d(9, 24), expiresAt: d(9, 31), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-deepavali',     type: 'HOLIDAY',   severity: 'HIGH',     score: 83,  confidence: 88,
    title: 'Deepavali — Little India & Islandwide',
    reasons: ['Public holiday — Little India light-up & bazaar', 'Family gatherings islandwide', 'Night bazaar till midnight'],
    suggestedCampaign: 'Festive campaign: "Happy Deepavali — Safe Rides for Family Celebrations"',
    potentialReach: 350000, location: 'Little India / Islandwide', startDate: d(9, 15), expiresAt: d(9, 15), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-it-show',       type: 'EVENT',     severity: 'HIGH',     score: 74,  confidence: 82,
    title: 'IT Show @ Suntec City',
    reasons: ['80k+ visitors over 4 days', 'Suntec area saturates — City Hall MRT crowded', 'Large item shoppers prefer taxis'],
    suggestedCampaign: 'Target Suntec visitors: "Big buys? We carry more — book a CDG taxi" campaign',
    potentialReach: 130000, location: 'Suntec City', startDate: d(9, 1), expiresAt: d(9, 4), createdAt: now, dismissed: false,
  },
  // ── November ──
  {
    id: 'opp-marathon',      type: 'EVENT',     severity: 'CRITICAL', score: 92,  confidence: 95,
    title: 'Standard Chartered Singapore Marathon',
    reasons: ['50,000 runners — CBD & ECP road closures 5am–2pm', 'Early morning demand 4–6am massive', 'Post-race recovery rides 1–4pm'],
    suggestedCampaign: 'Double push: "Marathon Eve" the night before + "Spectator Rides" morning of race',
    potentialReach: 480000, location: 'CBD / East Coast', startDate: d(10, 1), expiresAt: d(10, 1), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-xmas-lights',   type: 'EVENT',     severity: 'HIGH',     score: 80,  confidence: 85,
    title: 'Orchard Road Christmas Light-Up',
    reasons: ['Annual ceremony kicks off festive season', 'Orchard crowd builds from opening night', 'Weekend evening spike begins'],
    suggestedCampaign: 'Festive campaign: "Light Up Your Journey — CDG Rides the Orchard Strip"',
    potentialReach: 220000, location: 'Orchard Road', startDate: d(10, 20), expiresAt: d(11, 30), createdAt: now, dismissed: false,
  },
  {
    id: 'opp-rain-nov',      type: 'WEATHER',   severity: 'CRITICAL', score: 87,  confidence: 91,
    title: 'NE Monsoon Red Rain Alerts — November',
    reasons: ['NE monsoon peak — red-level alerts multiple days', 'Taxi demand +55% during red-level rain', 'Morning commutes heavily impacted'],
    suggestedCampaign: 'Monsoon season campaign: "Rain or Shine, CDG Delivers" — push during red-rain alerts',
    potentialReach: 550000, location: 'Islandwide', startDate: d(10, 8), expiresAt: d(10, 30), createdAt: now, dismissed: false,
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// EVENTS  (June – Nov 2026)
// ─────────────────────────────────────────────────────────────────────────────

export const STATIC_EVENTS: Event[] = [
  // June
  { id: 'ev-gsale',      name: 'Great Singapore Sale',              venue: 'Islandwide',           zone: 'CBD',        category: 'Festival',    startDate: d(5,1),   attendanceEst: 800000, opportunityScore: 74, source: 'static', createdAt: now },
  { id: 'ev-dragonboat', name: 'Dragon Boat Festival Races',        venue: 'Marina Bay',            zone: 'Marina',     category: 'Sports',      startDate: d(5,13),  attendanceEst: 35000,  opportunityScore: 62, source: 'static', createdAt: now },
  { id: 'ev-jazz',       name: 'Singapore Jazz Festival',           venue: 'Esplanade',             zone: 'City Hall',  category: 'Concert',     startDate: d(5,19),  attendanceEst: 18000,  opportunityScore: 70, source: 'static', createdAt: now },
  // July
  { id: 'ev-foodfest',   name: 'Singapore Food Festival',           venue: 'Clarke Quay',           zone: 'Clarke Quay',category: 'Festival',    startDate: d(6,4),   attendanceEst: 95000,  opportunityScore: 72, source: 'static', createdAt: now },
  { id: 'ev-nba',        name: 'NBA Pre-Season Singapore',          venue: 'Indoor Stadium Kallang',zone: 'Kallang',    category: 'Sports',      startDate: d(6,11),  attendanceEst: 15000,  opportunityScore: 95, source: 'static', createdAt: now },
  { id: 'ev-artscience', name: 'ArtScience Museum Annual Gala',     venue: 'Marina Bay Sands',      zone: 'Marina',     category: 'Exhibition',  startDate: d(6,18),  attendanceEst: 8000,   opportunityScore: 60, source: 'static', createdAt: now },
  // August
  { id: 'ev-ndprehear1', name: 'NDP Rehearsal — Night 1',           venue: 'The Float @ MBS',       zone: 'Marina',     category: 'Festival',    startDate: d(7,1),   attendanceEst: 90000,  opportunityScore: 80, source: 'static', createdAt: now },
  { id: 'ev-ndprehear2', name: 'NDP Preview Night',                 venue: 'The Float @ MBS',       zone: 'Marina',     category: 'Festival',    startDate: d(7,8),   attendanceEst: 110000, opportunityScore: 85, source: 'static', createdAt: now },
  { id: 'ev-ndp',        name: 'National Day Parade 2026',          venue: 'The Float @ MBS',       zone: 'Marina',     category: 'Festival',    startDate: d(7,9),   attendanceEst: 250000, opportunityScore: 99, source: 'static', createdAt: now },
  { id: 'ev-comedy',     name: 'Singapore Comedy Festival',         venue: 'Resorts World Sentosa', zone: 'Sentosa',    category: 'Concert',     startDate: d(7,14),  attendanceEst: 22000,  opportunityScore: 64, source: 'static', createdAt: now },
  { id: 'ev-hariraya',   name: 'Hari Raya Haji Celebrations',       venue: 'Geylang Serai / Sultan Mosque', zone: 'Geylang', category: 'Festival', startDate: d(7,20), attendanceEst: 180000, opportunityScore: 68, source: 'static', createdAt: now },
  // September
  { id: 'ev-winedine',   name: 'Wine & Dine Festival',              venue: 'Marina Bay Waterfront', zone: 'Marina',     category: 'Festival',    startDate: d(8,5),   attendanceEst: 28000,  opportunityScore: 73, source: 'static', createdAt: now },
  { id: 'ev-f1',         name: 'F1 Singapore Grand Prix',           venue: 'Marina Bay Street Circuit', zone: 'Marina', category: 'Sports',      startDate: d(8,18),  attendanceEst: 250000, opportunityScore: 99, source: 'static', createdAt: now },
  { id: 'ev-midautumn',  name: 'Mid-Autumn Festival @ Gardens',     venue: 'Gardens by the Bay',    zone: 'Marina',     category: 'Festival',    startDate: d(8,29),  attendanceEst: 55000,  opportunityScore: 65, source: 'static', createdAt: now },
  // October
  { id: 'ev-itshow',     name: 'IT Show @ Suntec City',             venue: 'Suntec City Convention',zone: 'City Hall',  category: 'Exhibition',  startDate: d(9,1),   attendanceEst: 80000,  opportunityScore: 74, source: 'static', createdAt: now },
  { id: 'ev-deepavali',  name: 'Deepavali Light-Up & Bazaar',       venue: 'Little India',          zone: 'Little India', category: 'Festival', startDate: d(9,15),  attendanceEst: 220000, opportunityScore: 82, source: 'static', createdAt: now },
  { id: 'ev-halloween',  name: 'Halloween Horror Nights (HHN)',     venue: 'Resorts World Sentosa', zone: 'Sentosa',    category: 'Concert',     startDate: d(9,24),  attendanceEst: 280000, opportunityScore: 90, source: 'static', createdAt: now },
  // November
  { id: 'ev-marathon',   name: 'Standard Chartered SG Marathon',   venue: 'CBD / East Coast Parkway', zone: 'CBD',    category: 'Sports',      startDate: d(10,1),  attendanceEst: 50000,  opportunityScore: 92, source: 'static', createdAt: now },
  { id: 'ev-natas',      name: 'NATAS Travel Fair 2026',            venue: 'Suntec City',           zone: 'City Hall',  category: 'Exhibition',  startDate: d(10,6),  attendanceEst: 45000,  opportunityScore: 66, source: 'static', createdAt: now },
  { id: 'ev-diwali-c',   name: 'Diwali Cultural Concert',           venue: 'Singapore Indoor Stadium', zone: 'Kallang', category: 'Concert',    startDate: d(10,14), attendanceEst: 12000,  opportunityScore: 71, source: 'static', createdAt: now },
  { id: 'ev-xmaslights', name: 'Orchard Road Christmas Light-Up',  venue: 'Orchard Road',          zone: 'Orchard',    category: 'Festival',    startDate: d(10,20), attendanceEst: 180000, opportunityScore: 80, source: 'static', createdAt: now },
  { id: 'ev-chrismas',   name: 'Christmas Countdown Concert',       venue: 'Marina Bay Sands',      zone: 'Marina',     category: 'Concert',     startDate: d(11,25), attendanceEst: 95000,  opportunityScore: 88, source: 'static', createdAt: now },
]

// ─────────────────────────────────────────────────────────────────────────────
// WEATHER  (June – Nov 2026) — Singapore seasonal forecast
// ─────────────────────────────────────────────────────────────────────────────

const mkWeather = (
  id: string, month: number, day: number,
  condition: string, high: number, low: number, rainProb: number, demandUplift: number
): WeatherDay => ({
  id, date: d(month, day), condition, high, low,
  rainProb, elNinoConfidence: 0, demandUplift, createdAt: now,
})

export const STATIC_WEATHER: WeatherSummary = {
  today: mkWeather('wx-today', new Date().getMonth(), new Date().getDate(), 'Partly Cloudy with Afternoon Showers', 32, 26, 60, 18),
  elNinoConfidence: 0,
  forecast: [
    // June – SW Monsoon onset, afternoon thunderstorms
    mkWeather('wx-jun-01', 5,  8,  'Afternoon Thunderstorms (SW Monsoon Onset)',  32, 26, 75, 28),
    mkWeather('wx-jun-02', 5,  13, 'Heavy Rain — Dragon Boat Festival',           30, 25, 85, 35),
    mkWeather('wx-jun-03', 5,  19, 'Partly Cloudy, Light Showers Evening',        32, 26, 55, 18),
    mkWeather('wx-jun-04', 5,  25, 'Thundery Showers, PM Peak',                   31, 25, 80, 32),
    mkWeather('wx-jun-05', 5,  30, 'Cloudy with Isolated Showers',                31, 26, 65, 22),
    // July – SW Monsoon active, hot & stormy
    mkWeather('wx-jul-01', 6,  4,  'Hot & Humid, PM Thunderstorms',               33, 27, 70, 25),
    mkWeather('wx-jul-02', 6,  7,  'RED WARNING — Heavy Rain, CBD Flooding Risk', 29, 25, 95, 55),
    mkWeather('wx-jul-03', 6,  11, 'Partly Cloudy (NBA Game Night — clear)',      32, 27, 40, 12),
    mkWeather('wx-jul-04', 6,  18, 'Warm & Sunny, Hazy',                          34, 28, 30, 8),
    mkWeather('wx-jul-05', 6,  25, 'Afternoon Thunderstorms',                     31, 26, 72, 28),
    // August – SW Monsoon tapering, NDP month
    mkWeather('wx-aug-01', 7,  1,  'NDP Rehearsal — Cloudy, Low Rain Risk',       32, 27, 35, 10),
    mkWeather('wx-aug-02', 7,  5,  'Thunderstorm Cluster — NE Singapore',         30, 25, 88, 40),
    mkWeather('wx-aug-03', 7,  9,  'National Day — Clear Skies, Warm',            32, 27, 20, 5),
    mkWeather('wx-aug-04', 7,  15, 'Partly Cloudy with Light Showers',            31, 26, 55, 18),
    mkWeather('wx-aug-05', 7,  20, 'Hot & Humid, Scattered Showers',              33, 27, 60, 20),
    mkWeather('wx-aug-06', 7,  28, 'Pre-Monsoon Transition, Afternoon Showers',   31, 26, 65, 22),
    // September – F1 month, inter-monsoon showers
    mkWeather('wx-sep-01', 8,  3,  'CRITICAL — Flash Flood Warning, Orchard',     29, 24, 95, 60),
    mkWeather('wx-sep-02', 8,  10, 'F1 Setup Week — Partly Cloudy',               32, 27, 45, 14),
    mkWeather('wx-sep-03', 8,  18, 'F1 Race Day — Clear Night Sky',               32, 27, 15, 4),
    mkWeather('wx-sep-04', 8,  19, 'F1 Race Night 2 — Partly Cloudy',             32, 27, 20, 5),
    mkWeather('wx-sep-05', 8,  20, 'F1 Final Night — Warm, Clear',                32, 27, 10, 3),
    mkWeather('wx-sep-06', 8,  25, 'Heavy Showers, Inter-Monsoon',                29, 25, 85, 38),
    mkWeather('wx-sep-07', 8,  29, 'Mid-Autumn Night — Clear, Warm',              31, 26, 25, 8),
    // October – NE Monsoon transition
    mkWeather('wx-oct-01', 9,  5,  'Warm & Partly Cloudy',                        32, 27, 50, 16),
    mkWeather('wx-oct-02', 9,  12, 'NE Monsoon Transition — Evening Showers',     30, 25, 70, 26),
    mkWeather('wx-oct-03', 9,  15, 'Deepavali — Warm & Humid, Light Showers',     31, 26, 45, 14),
    mkWeather('wx-oct-04', 9,  20, 'More Frequent Showers, Cooler',               29, 25, 78, 30),
    mkWeather('wx-oct-05', 9,  24, 'Halloween — Overcast, Drizzle',               29, 25, 65, 22),
    mkWeather('wx-oct-06', 9,  31, 'Heavy Evening Rain',                          28, 24, 85, 36),
    // November – NE Monsoon peak
    mkWeather('wx-nov-01', 10, 1,  'Marathon Day — Early AM Showers, Clear Later', 30, 25, 50, 16),
    mkWeather('wx-nov-02', 10, 8,  'RED WARNING — NE Monsoon Active',              27, 23, 95, 58),
    mkWeather('wx-nov-03', 10, 12, 'Persistent Rain, Overcast',                   27, 23, 90, 48),
    mkWeather('wx-nov-04', 10, 18, 'Heavy Showers, Morning Rush Impacted',        28, 23, 88, 45),
    mkWeather('wx-nov-05', 10, 22, 'Wet & Windy — NE Monsoon Peak',               27, 22, 92, 52),
    mkWeather('wx-nov-06', 10, 25, 'Christmas Light-Up — Drizzle, Festive Crowd', 28, 24, 70, 28),
    mkWeather('wx-nov-07', 10, 30, 'Overcast, Frequent Showers',                  27, 23, 85, 40),
  ],
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSPORT  (June – Nov 2026)
// ─────────────────────────────────────────────────────────────────────────────

const mkAlert = (
  id: string, type: string, severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  affectedLine: string | null, affectedRoad: string | null,
  description: string, demandUplift: number, month: number, day: number, endDay?: number
): TransportAlert => ({
  id, type, severity, affectedLine, affectedRoad, description,
  demandUplift, source: 'static',
  startTime: d(month, day),
  endTime: endDay ? d(month, endDay) : null,
  createdAt: now,
})

export const STATIC_TRANSPORT: TransportAlert[] = [
  // June
  mkAlert('tr-mrt-nsl-jun',   'MRT Maintenance', 'MEDIUM', 'North-South Line', null,
    'NSL planned track works 10pm–5am Woodlands to Yishun. Replace with buses. Taxi demand +25%.',
    25, 5, 24, 27),
  mkAlert('tr-ecp-jun',       'Road Works',      'LOW',    null, 'East Coast Parkway',
    'ECP resurfacing works — 1 lane closed midnight–5am. Minor morning peak delays.',
    8, 5, 10, 14),
  mkAlert('tr-orchard-jun',   'Road Closure',    'MEDIUM', null, 'Orchard Road',
    'GSS pedestrianisation weekends — Orchard Blvd closed Sat–Sun 6pm–midnight. Detour via Grange Rd.',
    22, 5, 6, 28),

  // July
  mkAlert('tr-ccl-jul',       'MRT Maintenance', 'HIGH',   'Circle Line', null,
    'CCL partial closure Bishan to Promenade 11pm–6am for 2 weeks. Feeder buses overwhelmed.',
    38, 6, 15, 29),
  mkAlert('tr-kallang-nba',   'Road Closure',    'HIGH',   null, 'Stadium Blvd / Nicoll Highway',
    'NBA game night — Stadium Boulevard closed from 6pm. Kallang approach congested. Taxi queue at Gate C.',
    42, 6, 11, 11),
  mkAlert('tr-pib-jul',       'Road Works',      'MEDIUM', null, 'Pan-Island Expressway',
    'PIE viaduct inspection — 2 lanes closed Toa Payoh to Clementi section, Fri 11pm–5am.',
    18, 6, 18, 19),

  // August
  mkAlert('tr-ndp-closures',  'Road Closure',    'CRITICAL', null, 'Marina Bay / Raffles Ave',
    'NDP road closures — Raffles Ave, Fullerton Rd, Marina Blvd closed all day Aug 9. Detour mandatory.',
    65, 7, 8, 9),
  mkAlert('tr-ndp-rehearsal', 'Road Closure',    'HIGH',   null, 'Marina Boulevard',
    'NDP rehearsal closures Aug 1 & 8 from 3pm–midnight. Same routes as race day.',
    45, 7, 1, 8),
  mkAlert('tr-tel-aug',       'MRT Works',       'LOW',    'Thomson-East Coast Line', null,
    'TEL signalling upgrade — minor delays Woodlands to Stevens. Expect 3–5min extra journey times.',
    10, 7, 22, 23),
  mkAlert('tr-sentosa-aug',   'Road Closure',    'MEDIUM', null, 'Sentosa Gateway',
    'Comedy Festival weekend — Sentosa Gateway queues. Use Harbourfront MRT + shuttle.',
    28, 7, 14, 16),

  // September
  mkAlert('tr-f1-closures',   'Road Closure',    'CRITICAL', null, 'Marina Bay / CBD Circuit Roads',
    'F1 circuit closures from Sep 10 — Raffles Ave, Temasek Ave, Republic Blvd, Marina Blvd. Detour via ECP.',
    70, 8, 10, 21),
  mkAlert('tr-f1-mrt',        'MRT Congestion',  'HIGH',   'Circle Line / EW Line', null,
    'F1 week MRT saturation — Promenade, Bayfront, City Hall stations at capacity post-race. Taxi demand surges.',
    55, 8, 18, 20),
  mkAlert('tr-pib-sep',       'Road Works',      'MEDIUM', null, 'CTE — Braddell Flyover',
    'CTE Braddell flyover maintenance — 1 lane closed nightly 10pm–5am, 2-week window.',
    15, 8, 5, 12),

  // October
  mkAlert('tr-suntec-oct',    'Road Closure',    'MEDIUM', null, 'Nicoll Highway / Raffles Blvd',
    'IT Show congestion — Suntec surrounds heavily congested weekends. Park & cab recommended.',
    30, 9, 1, 4),
  mkAlert('tr-ews-oct',       'MRT Maintenance', 'HIGH',   'East-West Line', null,
    'EWL weekend engineering works Oct 10–12 — Jurong East to Clementi replacement buses all weekend.',
    40, 9, 10, 12),
  mkAlert('tr-sentosa-hhn',   'Road Closure',    'HIGH',   null, 'Sentosa Gateway',
    'Halloween Horror Nights — Sentosa Gateway queues 9pm–2am every event night. Last bus 11:30pm.',
    50, 9, 24, 31),
  mkAlert('tr-li-deepavali',  'Road Closure',    'HIGH',   null, 'Little India / Serangoon Road',
    'Deepavali — Serangoon Rd pedestrianised 6pm–midnight. Race Course Rd closed. Geylang Rd alternate.',
    45, 9, 15, 15),

  // November
  mkAlert('tr-marathon-nov',  'Road Closure',    'CRITICAL', null, 'CBD / ECP Expressway',
    'Marathon — CBD road closures from midnight Nov 1. Raffles Place, Shenton Way, Marina Bay, ECP closed till 2pm.',
    72, 10, 1, 1),
  mkAlert('tr-tel-opening',   'New Station',     'LOW',    'Thomson-East Coast Line', null,
    'TEL extension opens — Upper Changi, Bayshore & East Coast Park stations open. Demand patterns shift.',
    12, 10, 22, 22),
  mkAlert('tr-nsl-nov',       'MRT Maintenance', 'HIGH',   'North-South Line', null,
    'NSL full-line maintenance Nov 29–30 — replacement buses Jurong East to Woodlands all day. High demand.',
    48, 10, 29, 30),
  mkAlert('tr-orchard-xmas',  'Road Closure',    'MEDIUM', null, 'Orchard Road',
    'Xmas light-up weekends from Nov 20 — Orchard Blvd pedestrianised Fri–Sun evenings. Taxi pick-up at Somerset.',
    32, 10, 20, 30),
]
