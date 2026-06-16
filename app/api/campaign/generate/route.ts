import { NextRequest, NextResponse } from 'next/server'

interface GeneratedCampaign {
  headline: string
  subheadline: string
  bodyText: string
  cta: string
  hashtags: string[]
  sendTime: string
  estimatedReach: string
}

interface CampaignPlan {
  campaignObjective: string
  targetAudience: string
  recommendedBudget: string
  recommendedChannels: string[]
  adCopy: string
  pushCopy: string
  bannerCopy: string
  successMetrics: string[]
}

// Channel-specific instructions so the AI tailors copy correctly
const CHANNEL_INSTRUCTIONS: Record<string, string> = {
  'Push Notification':
    'Write for a PUSH NOTIFICATION. Headline must be ≤8 words. Body must be 1–2 short sentences max 30 words. CTA max 3 words. Urgency and immediacy are key. No hashtags needed.',
  'Email Campaign':
    'Write for an EMAIL CAMPAIGN. Headline is the email subject line (≤60 chars, avoid spam words). Subheadline is the preview text. Body is 2–3 sentences, conversational. CTA is the button label (≤5 words). Include hashtags as internal keywords.',
  'In-App Promo':
    'Write for an IN-APP PROMOTIONAL BANNER. Headline ≤6 words, bold and punchy. Body is 1 sentence max 20 words shown below the banner. CTA is a tap-target label (≤4 words). Make it visually scannable.',
  'Driver Alert':
    'Write for a DRIVER ALERT notification sent to CDG taxi drivers. Headline is a clear alert title. Body is 2 short sentences: what is happening + what drivers should do. CTA is an action directive (e.g. "Head to Marina Bay"). Tone is operational, not marketing. No hashtags needed.',
  'Social Media':
    'Write for a SOCIAL MEDIA POST (Facebook/Instagram). Headline is the opening hook line. Body is 2–3 sentences engaging and relatable. CTA includes a call-to-share or engage. Include 4–5 relevant hashtags. Use an energetic tone.',
}

function buildPrompt(
  channel: string,
  opportunityTitle: string,
  opportunityType: string,
  targetAudience: string,
  tone: string,
  brandGuidelines?: string
): string {
  const instructions = CHANNEL_INSTRUCTIONS[channel] ??
    `Write marketing copy for the ${channel} channel.`

  const brandSection = brandGuidelines?.trim()
    ? `\nBrand Voice Guidelines (follow strictly):\n${brandGuidelines.trim()}\n`
    : ''

  return `You are a senior marketing copywriter for ComfortDelGro Singapore.
${brandSection}
Opportunity: ${opportunityTitle}
Type: ${opportunityType}
Channel: ${channel}
Target Audience: ${targetAudience}
Tone: ${tone}

Channel requirements: ${instructions}

Respond ONLY with valid JSON in exactly this format (no extra keys):
{
  "headline": "...",
  "subheadline": "...",
  "bodyText": "...",
  "cta": "...",
  "hashtags": ["#tag1", "#tag2"],
  "sendTime": "Best time to send (specific, e.g. 'Day of event, 2 hours before start')",
  "estimatedReach": "Brief reach description for this channel"
}`
}

function parseJSON(text: string): GeneratedCampaign {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('No JSON in response')
  return JSON.parse(match[0])
}

async function generateForChannel(
  ollamaUrl: string,
  model: string,
  channel: string,
  opportunityTitle: string,
  opportunityType: string,
  targetAudience: string,
  tone: string,
  brandGuidelines?: string
): Promise<GeneratedCampaign> {
  const prompt = buildPrompt(channel, opportunityTitle, opportunityType, targetAudience, tone, brandGuidelines)

  const res = await fetch(`${ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      format: 'json',
      stream: false,
      messages: [
        { role: 'system', content: 'You are a JSON API. Output ONLY valid JSON. No markdown, no explanation.' },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  })

  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
  const data = await res.json()
  return parseJSON(data.message?.content ?? '')
}

function buildPlanPrompt(
  opportunityTitle: string,
  opportunityType: string,
  targetAudience: string,
  tone: string,
  description: string,
  brandGuidelines?: string
): string {
  const brandSection = brandGuidelines?.trim()
    ? `\nBrand Voice Guidelines:\n${brandGuidelines.trim()}\n`
    : ''

  return `You are a senior marketing strategist for ComfortDelGro Singapore (Zig taxi app).
${brandSection}
Campaign Brief: ${description || opportunityTitle}
Opportunity: ${opportunityTitle}
Type: ${opportunityType}
Target Audience: ${targetAudience}
Tone: ${tone}

Create a complete campaign plan. Respond ONLY with valid JSON:
{
  "campaignObjective": "One clear sentence — what this campaign aims to achieve (e.g. drive app downloads, increase bookings during event)",
  "targetAudience": "Specific audience description with behaviours and context",
  "recommendedBudget": "Suggested SGD budget range and rationale (e.g. S$15,000–S$25,000 across 3 weeks)",
  "recommendedChannels": ["channel1", "channel2", "channel3"],
  "adCopy": "Full display/social ad copy — headline + 2-3 sentence body + CTA",
  "pushCopy": "Push notification — max 8 word title + 1 sentence body (under 30 words)",
  "bannerCopy": "In-app banner — punchy headline (max 6 words) + short subline + CTA label",
  "successMetrics": ["KPI 1 with target", "KPI 2 with target", "KPI 3 with target", "KPI 4 with target"]
}`
}

async function generatePlan(
  ollamaUrl: string,
  model: string,
  opportunityTitle: string,
  opportunityType: string,
  targetAudience: string,
  tone: string,
  description: string,
  brandGuidelines?: string
): Promise<CampaignPlan> {
  const prompt = buildPlanPrompt(opportunityTitle, opportunityType, targetAudience, tone, description, brandGuidelines)
  const res = await fetch(`${ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      format: 'json',
      stream: false,
      messages: [
        { role: 'system', content: 'You are a JSON API. Output ONLY valid JSON. No markdown, no explanation.' },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  })
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
  const data = await res.json()
  const match = (data.message?.content ?? '').match(/\{[\s\S]*\}/)
  if (!match) throw new Error('No JSON in response')
  return JSON.parse(match[0]) as CampaignPlan
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const {
    opportunityTitle,
    opportunityType,
    campaignType,
    campaignTypes,
    targetAudience,
    tone,
    description,
    brandGuidelines,
    mode,
  } = body

  // Normalise: accept either an array or comma-joined string
  const channels: string[] = Array.isArray(campaignTypes) && campaignTypes.length > 0
    ? campaignTypes
    : typeof campaignType === 'string' && campaignType.length > 0
      ? campaignType.split(',').map((s: string) => s.trim()).filter(Boolean)
      : ['Push Notification']

  const ollamaModel = req.headers.get('x-ollama-model') || process.env.OLLAMA_MODEL || 'gemma4:latest'
  const ollamaUrl   = process.env.OLLAMA_URL || 'http://localhost:11434'

  // Plan mode — generate structured campaign brief
  if (mode === 'plan') {
    try {
      const plan = await generatePlan(
        ollamaUrl, ollamaModel,
        opportunityTitle, opportunityType, targetAudience, tone,
        description ?? '',
        brandGuidelines
      )
      return NextResponse.json({ plan, provider: 'ollama', model: ollamaModel })
    } catch (err) {
      return NextResponse.json(
        { error: 'Plan generation failed', details: err instanceof Error ? err.message : String(err) },
        { status: 500 }
      )
    }
  }

  try {
    // Generate all channels in parallel
    const results = await Promise.all(
      channels.map(async ch => {
        try {
          const campaign = await generateForChannel(
            ollamaUrl, ollamaModel, ch,
            opportunityTitle, opportunityType, targetAudience, tone, brandGuidelines
          )
          return { channel: ch, campaign, error: null }
        } catch (err) {
          return { channel: ch, campaign: null, error: String(err) }
        }
      })
    )

    // Build map: channel → campaign (skip failed ones)
    const campaigns: Record<string, GeneratedCampaign> = {}
    for (const r of results) {
      if (r.campaign) campaigns[r.channel] = r.campaign
    }

    if (Object.keys(campaigns).length === 0) {
      throw new Error('All channels failed to generate')
    }

    // Legacy compatibility: also include `campaign` = first successful result
    const firstCampaign = campaigns[channels.find(c => campaigns[c]) ?? '']

    return NextResponse.json({
      campaigns,               // new: per-channel map
      campaign: firstCampaign, // legacy
      channels,
      provider: 'ollama',
      model: ollamaModel,
    })
  } catch (err) {
    return NextResponse.json(
      { error: 'Generation failed', details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    )
  }
}
