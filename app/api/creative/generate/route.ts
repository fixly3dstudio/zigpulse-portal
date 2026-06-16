import { NextRequest, NextResponse } from 'next/server'

interface FeedbackExample {
  tone: string
  headline: string
  body: string
  cta: string
}

function buildPrompt(
  brief: string,
  brand: string,
  platforms: string | string[],
  goodExamples: FeedbackExample[] = [],
) {
  let prompt = `Generate 3 ad copy variants for a ${brand} campaign.
Brief: ${brief}
Platforms: ${Array.isArray(platforms) ? platforms.join(', ') : platforms}`

  if (goodExamples.length > 0) {
    prompt += `\n\nHighly effective copy examples from past campaigns — match this quality and style:\n`
    goodExamples.slice(0, 3).forEach((ex, i) => {
      prompt += `\nExample ${i + 1} (${ex.tone}): "${ex.headline}" — ${ex.body.slice(0, 80)}…`
    })
  }

  prompt += `\n\nReturn ONLY valid JSON with no extra text:
{
  "variants": [
    { "tone": "Professional", "headline": "Short punchy headline (max 10 words)", "body": "2-3 sentence body copy", "cta": "Call-to-action text (max 5 words)", "hashtags": ["#tag1", "#tag2", "#tag3"] },
    { "tone": "Casual", "headline": "...", "body": "...", "cta": "...", "hashtags": ["..."] },
    { "tone": "Urgent", "headline": "...", "body": "...", "cta": "...", "hashtags": ["..."] }
  ]
}`
  return prompt
}

function parseJSON(text: string) {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('No JSON in response')
  return JSON.parse(match[0])
}

export async function POST(req: NextRequest) {
  const ollamaModel = req.headers.get('x-ollama-model') || process.env.OLLAMA_MODEL || 'gemma4:latest'
  const { brief, brand, platforms, goodExamples } = await req.json()

  if (!brief || !brand) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })

  const prompt = buildPrompt(brief, brand, platforms, goodExamples ?? [])
  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434'

  try {
    const res = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        format: 'json',
        stream: false,
        messages: [
          { role: 'system', content: 'You are a JSON API. Respond ONLY with valid JSON.' },
          { role: 'user', content: prompt },
        ],
      }),
    })
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
    const data = await res.json()
    return NextResponse.json(parseJSON(data.message?.content ?? ''))
  } catch (err) {
    return NextResponse.json(
      { error: 'Generation failed', details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    )
  }
}
