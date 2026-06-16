import { NextRequest, NextResponse } from 'next/server'

// ─── Mock data fallback (realistic curated posts) ─────────────────────────────

const MOCK: Record<string, InstagramPost[]> = {
  grabsg: [
    { id: 'm1', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/food,delivery,singapore?lock=101', caption: '🍔 Mid-Year Mega Deals are HERE! Get 40% off your next GrabFood order with GrabUnlimited. Limited time only — grab it before it\'s gone! #GrabSG #GrabFood #MidYearSale #FoodDelivery', likes: 3241, comments: 187, timestamp: '2026-06-05T10:00:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
    { id: 'm2', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/car,driver,safety?lock=102', caption: 'Your safety is our top priority. Every GrabCar trip is covered by our SafeRide promise — verified drivers, real-time GPS, 24/7 support. Ride with confidence. 🛡️ #GrabSafeRide #GrabCar #SafeFirst', likes: 2108, comments: 94, timestamp: '2026-06-03T08:30:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
    { id: 'm3', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/reward,loyalty,voucher?lock=103', caption: 'Double your GrabRewards points this weekend only! Every dollar spent = 2x points redeemable for free rides, food vouchers & more. 🌟 Tap the link in bio. #GrabRewards #GrabSG', likes: 1876, comments: 63, timestamp: '2026-06-01T12:00:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
    { id: 'm4', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/ride,promo,discount?lock=104', caption: 'Use code GRABSG20 for 20% off your next ride! Valid for all new users this month 🎉 Share with a friend who needs a ride. #GrabPromo #GrabSG #RideWithGrab', likes: 4532, comments: 312, timestamp: '2026-05-28T09:00:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
    { id: 'm5', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/grocery,market,fresh?lock=105', caption: 'Groceries delivered in 30 minutes or less with GrabMart! Fresh produce, daily essentials — all at your door. No more weekend grocery runs 🛒 #GrabMart #GroceryDelivery', likes: 1543, comments: 78, timestamp: '2026-05-25T11:00:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
    { id: 'm6', username: 'grabsg', displayName: 'Grab Singapore', imageUrl: 'https://loremflickr.com/600/600/singapore,celebration,holiday?lock=106', caption: 'Happy National Day Singapore! 🇸🇬 Celebrate with a FREE ride voucher — redeemable on 9 August. One nation, one Grab. #NationalDay #SG60 #GrabSG', likes: 6821, comments: 445, timestamp: '2026-05-20T08:00:00Z', postUrl: 'https://www.instagram.com/grabsg/' },
  ],
  gojeksg: [
    { id: 'g1', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/motorcycle,scooter,city?lock=201', caption: '🏍️ Flat fare, every day. GoRide gets you there without the surprise billing. Book now and beat the traffic! #GoRide #GojekSG #FlatFare #CityCommute', likes: 1823, comments: 104, timestamp: '2026-06-04T09:00:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
    { id: 'g2', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/payment,mobile,cashback?lock=202', caption: 'Pay with GoPay and get 10% cashback on every ride 💰 Your wallet will thank you. Activate GoPay in the app now. #GoPay #CashbackDeals #GojekSG', likes: 2944, comments: 178, timestamp: '2026-06-02T10:30:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
    { id: 'g3', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/driver,portrait,community?lock=203', caption: 'Meet Ahmad — a Gojek driver for 3 years who\'s put 3 kids through school 💚 Our drivers are heroes. Share this if you appreciate your driver! #DriverHeroes #GojekSG #CommunityFirst', likes: 5217, comments: 623, timestamp: '2026-05-30T08:00:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
    { id: 'g4', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/hawker,noodle,singapore?lock=204', caption: 'Your favourite hawker food, now delivered 🍜 GoFood brings Singapore\'s best local flavours to your door. Order now — use GOSG15 for 15% off! #GoFood #HawkerFood #GojekSG', likes: 3102, comments: 241, timestamp: '2026-05-27T12:00:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
    { id: 'g5', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/night,city,lights?lock=205', caption: 'Late nights in SG? We\'ve got you 🌙 GoRide and GoCar available 24/7 — safe, reliable, and always on time. #LateNightRides #GojekSG #AlwaysOn', likes: 1654, comments: 87, timestamp: '2026-05-24T22:00:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
    { id: 'g6', username: 'gojeksg', displayName: 'Gojek Singapore', imageUrl: 'https://loremflickr.com/600/600/friends,refer,bonus?lock=206', caption: 'Refer a friend & both get $5 off 🎁 The more you share, the more you save. Tap the link in bio to get your referral code! #GojekSG #ReferralBonus #RideAndSave', likes: 2387, comments: 156, timestamp: '2026-05-21T09:00:00Z', postUrl: 'https://www.instagram.com/gojeksg/' },
  ],
  tadamovsg: [
    { id: 't1', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/taxi,driver,fairness?lock=301', caption: '0% commission. Always. While others take up to 30% from drivers, TADA keeps it at zero. Because fair pay is not optional. 💙 #TADAsg #ZeroCommission #FairForDrivers', likes: 987, comments: 143, timestamp: '2026-06-03T11:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
    { id: 't2', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/electric,vehicle,green?lock=302', caption: 'Choose the green ride 🌿 TADA EV — electric vehicles for eco-conscious commuters. Same great service, zero emissions. Book your EV ride today! #TADAEV #GreenRide #SustainableSG', likes: 1234, comments: 89, timestamp: '2026-06-01T09:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
    { id: 't3', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/price,transparent,app?lock=303', caption: 'What you see is what you pay. No surge, no hidden fees, no surprises. TADA pricing is transparent — always. 🔍 #TADAsg #TransparentPricing #HonestRides', likes: 876, comments: 67, timestamp: '2026-05-29T10:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
    { id: 't4', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/driver,recruitment,opportunity?lock=304', caption: 'Drive smarter, earn more 💪 Join TADA as a driver and keep 100% of your earnings. Sign up at the link in bio. #JoinTADA #DriveAndEarn #ZeroCommission', likes: 654, comments: 112, timestamp: '2026-05-26T09:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
    { id: 't5', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/airport,changi,transfer?lock=305', caption: '✈️ Heading to Changi? Book your TADA airport transfer — fixed price, no surge, comfortable ride. Stress-free travel starts here. #TADAsg #AirportTransfer #ChangiAirport', likes: 789, comments: 54, timestamp: '2026-05-23T07:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
    { id: 't6', username: 'tadamovsg', displayName: 'TADA Singapore', imageUrl: 'https://loremflickr.com/600/600/customer,happy,service?lock=306', caption: '"TADA is the only app where I feel like the driver actually cares." — Sarah, regular TADA rider ❤️ Real riders, real stories. #TADAsg #RiderStories #CommunityFirst', likes: 1102, comments: 98, timestamp: '2026-05-20T10:00:00Z', postUrl: 'https://www.instagram.com/tadamovsg/' },
  ],
  zigbycdg: [
    { id: 'z1', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/taxi,singapore,night?lock=401', caption: '🚖 Singapore\'s most trusted ride — now on your phone. Book a Zig taxi for your next trip and experience the difference. Fixed fares, trained drivers, always on time. #ZigByCDG #TrustedRide #SingaporeTaxi', likes: 1543, comments: 87, timestamp: '2026-06-05T08:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
    { id: 'z2', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/airport,terminal,arrival?lock=402', caption: '✈️ Flying soon? Book your airport transfer with Zig — fixed fare guaranteed, no surge pricing ever. Your driver will be waiting when you land. #ZigAirport #ChangiAirport #FixedFare', likes: 2108, comments: 134, timestamp: '2026-06-03T07:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
    { id: 'z3', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/singapore,heritage,cityscape?lock=403', caption: '50 years of serving Singapore 🇸🇬 From our first taxi to your latest Zig ride, we\'ve been part of your journey. Thank you for trusting us. #CDG50Years #ZigByCDG #SingaporeHeritage', likes: 4821, comments: 387, timestamp: '2026-06-01T10:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
    { id: 'z4', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/phone,app,download?lock=404', caption: '🎁 First ride FREE! Download the Zig app and your first $10 is on us. No promo code needed — the discount applies automatically. Share this with someone who needs a reliable ride! #ZigByCDG #FirstRideFree #DownloadNow', likes: 3654, comments: 298, timestamp: '2026-05-28T09:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
    { id: 'z5', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/driver,professional,uniform?lock=405', caption: 'Every Zig driver goes through 40+ hours of training. Courtesy, safety, and professionalism — it\'s not just a promise, it\'s our standard 🏆 #ZigDrivers #ProfessionalService #ZigByCDG', likes: 2341, comments: 156, timestamp: '2026-05-25T10:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
    { id: 'z6', username: 'zigbycdg', displayName: 'Zig by CDG', imageUrl: 'https://loremflickr.com/600/600/business,corporate,travel?lock=406', caption: '💼 Business travel made easy. Zig Corporate accounts include e-receipts, monthly billing, and priority booking for your team. Contact us at the link in bio. #ZigCorporate #BusinessTravel #CDG', likes: 876, comments: 43, timestamp: '2026-05-22T09:00:00Z', postUrl: 'https://www.instagram.com/zigbycdg/' },
  ],
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface InstagramPost {
  id: string
  username: string
  displayName: string
  imageUrl: string
  caption: string
  likes: number
  comments: number
  timestamp: string
  postUrl: string
}

// ─── Instagram scraper ────────────────────────────────────────────────────────

function igHeaders(sessionId?: string) {
  return {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'x-ig-app-id': '936619743392459',
    'x-ig-www-claim': '0',
    'x-requested-with': 'XMLHttpRequest',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    'Origin': 'https://www.instagram.com',
    'Referer': 'https://www.instagram.com/',
    ...(sessionId ? { Cookie: `sessionid=${sessionId}; ig_did=1; csrftoken=missing` } : {}),
  }
}

function parseProfileJson(json: Record<string, unknown>, username: string): InstagramPost[] | null {
  const user = (json?.data as Record<string, unknown>)?.user as Record<string, unknown>
  if (!user) return null
  const edges = ((user?.edge_owner_to_timeline_media as Record<string, unknown>)?.edges as unknown[]) ?? []
  if (edges.length === 0) return null
  const displayName = (user?.full_name as string) || username
  return edges.slice(0, 6).map((edge: unknown) => {
    const e = (edge as Record<string, unknown>).node as Record<string, unknown>
    const shortcode = e?.shortcode as string
    const imageUrl = (e?.thumbnail_src ?? e?.display_url) as string
    const captionEdges = ((e?.edge_media_to_caption as Record<string, unknown>)?.edges as unknown[]) ?? []
    const caption = (((captionEdges[0] as Record<string, unknown>)?.node as Record<string, unknown>)?.text as string) || ''
    const likes = ((e?.edge_liked_by as Record<string, unknown>)?.count as number) ?? 0
    const comments = ((e?.edge_media_to_comment as Record<string, unknown>)?.count as number) ?? 0
    const timestamp = new Date(((e?.taken_at_timestamp as number) ?? 0) * 1000).toISOString()
    return { id: shortcode, username, displayName, imageUrl, caption, likes, comments, timestamp, postUrl: `https://www.instagram.com/p/${shortcode}/` } satisfies InstagramPost
  })
}

async function scrapeInstagram(username: string): Promise<InstagramPost[] | null> {
  const sessionId = process.env.INSTAGRAM_SESSION_ID
  const headers = igHeaders(sessionId)

  // Method 1: Parse profile HTML — Instagram embeds post data in <script type="application/json"> tags
  try {
    const res = await fetch(`https://www.instagram.com/${username}/`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache',
        'sec-ch-ua': '"Chromium";v="124", "Google Chrome";v="124"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'document',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-site': 'none',
        'upgrade-insecure-requests': '1',
        ...(sessionId ? { Cookie: `sessionid=${sessionId}; ig_did=1` } : {}),
      },
      signal: AbortSignal.timeout(14000),
    })
    if (res.ok) {
      const html = await res.text()
      // Extract JSON blobs from script tags
      const scriptMatches = [...html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)]
      for (const match of scriptMatches) {
        try {
          const json = JSON.parse(match[1]) as Record<string, unknown>
          // Walk the JSON tree looking for media nodes
          const posts = extractPostsFromJson(json, username)
          if (posts && posts.length > 0) return posts
        } catch { /* try next */ }
      }
      // Also try extracting from inline script content (legacy _sharedData)
      const sharedMatch = html.match(/window\._sharedData\s*=\s*(\{.+?\});<\/script>/)
      if (sharedMatch) {
        try {
          const json = JSON.parse(sharedMatch[1]) as Record<string, unknown>
          const posts = extractPostsFromJson(json, username)
          if (posts && posts.length > 0) return posts
        } catch { /* fall through */ }
      }
    }
  } catch { /* fall through */ }

  // Method 2: web_profile_info API with session cookie
  try {
    const res = await fetch(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`,
      { headers, signal: AbortSignal.timeout(12000) }
    )
    if (res.ok) {
      const json = await res.json() as Record<string, unknown>
      const parsed = parseProfileJson(json, username)
      if (parsed && parsed.length > 0) return parsed
    }
  } catch { /* fall through */ }

  // Method 3: legacy __a=1
  try {
    const res = await fetch(
      `https://www.instagram.com/${username}/?__a=1&__d=dis`,
      { headers: { ...headers, 'x-requested-with': 'XMLHttpRequest' }, signal: AbortSignal.timeout(12000) }
    )
    if (res.ok) {
      const text = await res.text()
      if (text.startsWith('{')) {
        const json = JSON.parse(text) as Record<string, unknown>
        const posts = extractPostsFromJson(json, username)
        if (posts && posts.length > 0) return posts
      }
    }
  } catch { /* fall through */ }

  return null
}

// Recursively search any JSON blob for Instagram post/media nodes
function extractPostsFromJson(obj: unknown, username: string, depth = 0): InstagramPost[] | null {
  if (depth > 12 || !obj || typeof obj !== 'object') return null
  const o = obj as Record<string, unknown>

  // Check if this node looks like a media edges array
  if (Array.isArray(o.edges) && (o.edges as unknown[]).length > 0) {
    const edges = o.edges as unknown[]
    const first = (edges[0] as Record<string, unknown>)?.node as Record<string, unknown>
    if (first?.shortcode || first?.display_url || first?.thumbnail_src) {
      const displayName = (username.charAt(0).toUpperCase() + username.slice(1)).replace(/sg$/, ' Singapore')
      const posts = edges.slice(0, 6).map((edge: unknown) => {
        const e = (edge as Record<string, unknown>).node as Record<string, unknown>
        const shortcode = (e?.shortcode as string) || String(Math.random())
        const imageUrl = ((e?.thumbnail_src ?? e?.display_url ?? e?.image_versions2) as string) || ''
        const captionEdges = ((e?.edge_media_to_caption as Record<string, unknown>)?.edges as unknown[]) ?? []
        const caption = (((captionEdges[0] as Record<string, unknown>)?.node as Record<string, unknown>)?.text as string)
          ?? (e?.caption as string) ?? ''
        const likes = ((e?.edge_liked_by as Record<string, unknown>)?.count as number)
          ?? ((e?.like_count) as number) ?? 0
        const comments = ((e?.edge_media_to_comment as Record<string, unknown>)?.count as number)
          ?? ((e?.comment_count) as number) ?? 0
        const ts = (e?.taken_at_timestamp as number) ?? (e?.taken_at as number) ?? 0
        const timestamp = ts ? new Date(ts * 1000).toISOString() : new Date().toISOString()
        return { id: shortcode, username, displayName, imageUrl, caption, likes, comments, timestamp, postUrl: `https://www.instagram.com/p/${shortcode}/` } satisfies InstagramPost
      }).filter(p => p.imageUrl)
      if (posts.length > 0) return posts
    }
  }

  // Recurse into object values
  for (const val of Object.values(o)) {
    if (val && typeof val === 'object') {
      const result = extractPostsFromJson(val, username, depth + 1)
      if (result && result.length > 0) return result
    }
  }
  return null
}

// ─── Route ────────────────────────────────────────────────────────────────────

// ── 4-hour server-side cache ──────────────────────────────────────────────────
const CACHE_TTL_MS = 4 * 60 * 60 * 1000
const cache = new Map<string, { posts: InstagramPost[]; source: 'live' | 'curated'; fetchedAt: number }>()

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username') ?? ''
  if (!username) return NextResponse.json({ error: 'username required' }, { status: 400 })

  // Accept session from query param (test button) or env var (production)
  const sessionFromQuery = req.nextUrl.searchParams.get('_session') ?? ''
  if (sessionFromQuery) process.env.INSTAGRAM_SESSION_ID = sessionFromQuery
  const forceRefresh = req.nextUrl.searchParams.get('refresh') === '1'

  // Serve from 4h cache (live data only — curated is instant anyway)
  const cached = cache.get(username)
  if (cached && !forceRefresh && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      posts: cached.posts,
      source: cached.source,
      fetchedAt: new Date(cached.fetchedAt).toISOString(),
      nextRefresh: new Date(cached.fetchedAt + CACHE_TTL_MS).toISOString(),
      cached: true,
    })
  }

  const mockKey = username.toLowerCase().replace(/[^a-z0-9]/g, '')

  const origin = req.nextUrl.origin
  const proxyImg = (url: string) => `${origin}/api/image-proxy?url=${encodeURIComponent(url)}`

  // Try live scrape first — proxy images to avoid CORS
  const fetchedAt = Date.now()
  const live = await scrapeInstagram(username)
  if (live && live.length > 0) {
    const proxied = live.map(p => ({ ...p, imageUrl: proxyImg(p.imageUrl) }))
    cache.set(username, { posts: proxied, source: 'live', fetchedAt })
    return NextResponse.json({
      posts: proxied,
      source: 'live',
      fetchedAt: new Date(fetchedAt).toISOString(),
      nextRefresh: new Date(fetchedAt + CACHE_TTL_MS).toISOString(),
      cached: false,
    })
  }

  // Fall back to curated mock data — proxy images through server to avoid CORS
  const mock = (MOCK[mockKey] ?? []).map(p => ({ ...p, imageUrl: proxyImg(p.imageUrl) }))
  cache.set(username, { posts: mock, source: 'curated', fetchedAt })
  return NextResponse.json({
    posts: mock,
    source: 'curated',
    fetchedAt: new Date(fetchedAt).toISOString(),
    nextRefresh: new Date(fetchedAt + CACHE_TTL_MS).toISOString(),
    cached: false,
  })
}
