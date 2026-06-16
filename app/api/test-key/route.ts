import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
  const { provider, apiKey } = await req.json()
  if (!apiKey) return NextResponse.json({ ok: false, error: 'No API key provided' }, { status: 400 })

  if (provider === 'anthropic') {
    try {
      const client = new Anthropic({ apiKey })
      await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      })
      return NextResponse.json({ ok: true })
    } catch (err: unknown) {
      const status = (err as { status?: number }).status
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('credit balance') || msg.includes('billing')) {
        return NextResponse.json({ ok: true, warning: 'Key is valid but your account has no credits. Top up at console.anthropic.com/billing' })
      }
      if (status === 401) return NextResponse.json({ ok: false, error: 'Invalid API key' })
      if (status === 403) return NextResponse.json({ ok: false, error: 'Key valid but lacks permission' })
      return NextResponse.json({ ok: false, error: `${status ? `[${status}] ` : ''}${msg}` })
    }
  }

  if (provider === 'openai') {
    try {
      const client = new OpenAI({ apiKey })
      await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      })
      return NextResponse.json({ ok: true })
    } catch (err: unknown) {
      const status = (err as { status?: number }).status
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('billing') || msg.includes('quota') || msg.includes('insufficient')) {
        return NextResponse.json({ ok: true, warning: 'Key is valid but your account has no credits. Top up at platform.openai.com/billing' })
      }
      if (status === 401) return NextResponse.json({ ok: false, error: 'Invalid API key' })
      if (status === 429) return NextResponse.json({ ok: true, warning: 'Key is valid but rate limited or out of credits' })
      return NextResponse.json({ ok: false, error: `${status ? `[${status}] ` : ''}${msg}` })
    }
  }

  if (provider === 'gemini') {
    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
      await model.generateContent('Hi')
      return NextResponse.json({ ok: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('API_KEY_INVALID') || msg.includes('401')) return NextResponse.json({ ok: false, error: 'Invalid API key' })
      if (msg.includes('quota') || msg.includes('429')) return NextResponse.json({ ok: true, warning: 'Key is valid but quota exceeded' })
      return NextResponse.json({ ok: false, error: msg })
    }
  }

  if (provider === 'ollama') {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434'
    const model = apiKey // apiKey field is reused to pass model name for Ollama
    try {
      // Check if Ollama is running
      const healthRes = await fetch(`${ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(3000) })
      if (!healthRes.ok) return NextResponse.json({ ok: false, error: 'Ollama is not running' })
      const { models } = await healthRes.json()
      const available = models?.map((m: { name: string }) => m.name) ?? []
      const found = available.some((n: string) => n.startsWith(model))
      if (!found) {
        return NextResponse.json({ ok: false, error: `Model "${model}" not pulled yet. Run: ollama pull ${model}`, available })
      }
      // Quick generation test
      const client = new OpenAI({ baseURL: `${ollamaUrl}/v1`, apiKey: 'ollama' })
      await client.chat.completions.create({
        model,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      })
      return NextResponse.json({ ok: true, available })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('ECONNREFUSED') || msg.includes('fetch')) {
        return NextResponse.json({ ok: false, error: 'Ollama is not running — run: brew services start ollama' })
      }
      return NextResponse.json({ ok: false, error: msg })
    }
  }

  return NextResponse.json({ ok: false, error: 'Unknown provider' }, { status: 400 })
}
