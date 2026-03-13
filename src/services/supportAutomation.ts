export type ReplyChannel = 'general' | 'whatsapp' | 'email'
export type OutboundChannel = 'whatsapp' | 'email'

const API_BASE = import.meta.env.VITE_SUPPORT_API_URL || 'http://localhost:8787'

async function postJson<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await response.json()
  if (!response.ok) {
    const message = data?.error || 'Request failed.'
    throw new Error(message)
  }
  return data as T
}

export type AiReplyResponse = {
  ok: boolean
  channel: ReplyChannel
  reply: string
  detectedDevice: string
  matchedIssue: string | null
}

export function generateAiReply(payload: {
  channel: ReplyChannel
  message: string
  device?: string
}) {
  return postJson<AiReplyResponse>('/api/ai/reply', payload)
}

export type OutboundResponse = {
  ok: boolean
  delivery: {
    status: 'sent' | 'mocked'
    provider: string
    messageId?: string | null
    reason?: string
  }
}

export function sendOutboundWhatsApp(payload: {
  to: string
  message: string
  provider?: string
}) {
  return postJson<OutboundResponse>('/api/outbound/whatsapp', payload)
}

export function sendOutboundEmail(payload: {
  to: string
  subject: string
  text: string
  provider?: string
}) {
  return postJson<OutboundResponse>('/api/outbound/email', payload)
}

export function automateReplyAndSend(payload: {
  channel: OutboundChannel
  message: string
  device?: string
  destination: string
  subject?: string
  provider?: string
}) {
  return postJson<{
    ok: boolean
    ai: { reply: string; resolvedDevice: string; match: string | null }
    delivery: OutboundResponse['delivery']
  }>('/api/support/automate', payload)
}
