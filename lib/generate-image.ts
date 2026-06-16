export interface GenerateImageResult {
  imageUrl: string
  prompt: string
  source: 'pollinations'
}

function buildUrl(prompt: string, seed: number): string {
  const clean = prompt
    .replace(/[^\w\s,.\-()'!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 350)
  const full = `${clean}, Singapore skyline, cinematic lighting, photorealistic, 8K`
  return (
    `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}` +
    `?width=1024&height=576&model=turbo&seed=${seed}&enhance=false&nofeed=true`
  )
}

async function verifyUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(55_000) })
    if (!res.ok) return false
    const ct = res.headers.get('content-type') ?? ''
    return ct.includes('image') || ct.startsWith('application/octet')
  } catch { return false }
}

export async function generateImage(
  eventTitle: string,
  eventKind: string,
  venue: string,
  description: string,
  ollamaModel = 'gemma4:latest',
): Promise<GenerateImageResult> {
  let prompt: string
  try {
    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ollamaModel,
        format: 'json',
        stream: false,
        messages: [
          { role: 'system', content: 'You are a Stable Diffusion prompt engineer. Output ONLY valid JSON: {"prompt":"..."}. Max 50 words. Comma-separated tags.' },
          { role: 'user', content: `Prompt for ComfortDelGro Singapore marketing image. Event: ${eventTitle}, ${eventKind} at ${venue || 'Singapore'}. Must include: Singapore landmark, CDG navy-blue taxi, cinematic lighting.` },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    })
    const data = await res.json()
    const match = (data.message?.content ?? '').match(/\{[\s\S]*?\}/)
    const parsed = match ? JSON.parse(match[0]) : {}
    prompt = parsed.prompt?.length > 10 ? parsed.prompt.trim() : ''
    if (!prompt) throw new Error('empty')
  } catch {
    prompt = `${eventTitle}, ${venue || 'Marina Bay Singapore'}, ComfortDelGro navy-blue yellow taxi, golden-hour lighting, Singapore skyline, professional advertising photography`
  }

  const seed = Math.floor(Date.now() % 1_000_000)
  const url = buildUrl(prompt, seed)
  const ok = await verifyUrl(url)
  return {
    imageUrl: ok ? url : buildUrl(prompt, seed + 1),
    prompt,
    source: 'pollinations',
  }
}
