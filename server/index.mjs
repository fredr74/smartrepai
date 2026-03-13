import { createServer } from 'node:http'

const PORT = Number(process.env.SUPPORT_API_PORT || 8787)
const APP_NAME = 'Smart Repair Support API'

const PHONE = 'phone'
const LAPTOP = 'laptop'
const COMPUTER = 'computer'
const TABLET = 'tablet'
const PRINTER = 'printer'
const ROUTER = 'router'
const OTHER = 'other'

const deviceLabels = {
  [PHONE]: 'Phone',
  [LAPTOP]: 'Laptop',
  [COMPUTER]: 'Computer',
  [TABLET]: 'Tablet',
  [PRINTER]: 'Printer',
  [ROUTER]: 'Router',
  [OTHER]: 'Device',
}

const deviceHints = {
  [PHONE]: ['phone', 'mobile', 'android', 'iphone', 'ios', 'samsung', 'infinix', 'tecno'],
  [LAPTOP]: ['laptop', 'notebook', 'macbook', 'keyboard', 'trackpad'],
  [COMPUTER]: ['computer', 'desktop', 'pc', 'monitor', 'cpu', 'windows'],
  [TABLET]: ['tablet', 'ipad'],
  [PRINTER]: ['printer', 'toner', 'cartridge', 'print'],
  [ROUTER]: ['router', 'wi fi', 'wifi', 'modem', 'internet'],
  [OTHER]: [],
}

const fallbackByDevice = {
  [PHONE]: ['Restart the phone.', 'Try another charger and cable.', 'Install software updates.'],
  [LAPTOP]: ['Restart the laptop.', 'Close heavy apps.', 'Install OS and driver updates.'],
  [COMPUTER]: ['Check all cables.', 'Try another monitor.', 'Look for error lights or beep codes.'],
  [TABLET]: ['Charge for 30 minutes.', 'Restart the tablet.', 'Install software updates.'],
  [PRINTER]: ['Check paper and toner.', 'Restart the printer.', 'Reconnect USB or Wi-Fi.'],
  [ROUTER]: ['Power cycle modem/router.', 'Confirm WAN cable.', 'Check ISP availability.'],
  [OTHER]: ['Share model, symptoms, and any error message.'],
}

const knowledgeBase = [
  {
    issue: 'Battery or charging failure',
    device: PHONE,
    keywords: ['not charging', 'battery drains', 'dead battery', 'charger'],
    quickChecks: ['Use an original charger/cable.', 'Check charging port for dirt.', 'Try charge for 30 min.'],
    steps: ['Restart device.', 'Disable power-heavy apps.', 'Update firmware.'],
  },
  {
    issue: 'Slow performance and freezing',
    device: LAPTOP,
    keywords: ['slow', 'freezing', 'lag', 'hang'],
    quickChecks: ['Check storage space.', 'Close startup apps.', 'Run malware scan.'],
    steps: ['Reboot.', 'Update OS/drivers.', 'Test hardware diagnostics.'],
  },
  {
    issue: 'No display with power on',
    device: COMPUTER,
    keywords: ['no display', 'black screen', 'monitor off'],
    quickChecks: ['Reseat display cable.', 'Try another monitor/cable.', 'Check GPU seating.'],
    steps: ['Power cycle.', 'Boot with minimum hardware.', 'Check POST beeps/LED codes.'],
  },
  {
    issue: 'Paper or print queue issue',
    device: PRINTER,
    keywords: ['not printing', 'paper jam', 'queue'],
    quickChecks: ['Clear queue.', 'Check paper path.', 'Confirm printer online.'],
    steps: ['Restart printer and PC.', 'Reinstall printer driver.', 'Run printer self-test.'],
  },
  {
    issue: 'Wi-Fi connected but no internet',
    device: ROUTER,
    keywords: ['no internet', 'wifi connected', 'network down'],
    quickChecks: ['Restart modem/router.', 'Check ISP outage.', 'Verify WAN light status.'],
    steps: ['Reset WAN settings.', 'Test on another device.', 'Factory reset router if needed.'],
  },
]

const normalize = (value = '') =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const detectDevice = (text = '') => {
  const query = normalize(text)
  let bestDevice = OTHER
  let bestScore = 0

  Object.entries(deviceHints).forEach(([device, hints]) => {
    const score = hints.reduce((acc, hint) => acc + (query.includes(normalize(hint)) ? 1 : 0), 0)
    if (score > bestScore) {
      bestScore = score
      bestDevice = device
    }
  })

  return bestDevice
}

const scoreEntry = (entry, query, deviceHint) => {
  const haystack = normalize(query)
  let score = 0
  entry.keywords.forEach((keyword) => {
    if (haystack.includes(normalize(keyword))) score += 3
  })
  if (deviceHint && entry.device === deviceHint) score += 2
  if (haystack.includes(entry.device)) score += 1
  return score
}

const buildBaseReply = ({ message, device }) => {
  const userMessage = String(message || '').trim()
  const resolvedDevice = device || detectDevice(userMessage) || OTHER

  if (!userMessage) {
    return {
      resolvedDevice,
      reply: 'Please share the device model, what happened, and any error code.',
      match: null,
    }
  }

  const bestMatch = knowledgeBase
    .map((entry) => ({ entry, score: scoreEntry(entry, userMessage, resolvedDevice) }))
    .sort((a, b) => b.score - a.score)[0]

  if (!bestMatch || bestMatch.score <= 0) {
    return {
      resolvedDevice,
      reply: [
        `I could not find an exact issue yet. Start with this ${deviceLabels[resolvedDevice]} checklist:`,
        ...fallbackByDevice[resolvedDevice].map((step, i) => `${i + 1}. ${step}`),
        'If this does not help, continue with WhatsApp, phone, or email support.',
      ].join('\n'),
      match: null,
    }
  }

  const { entry } = bestMatch
  return {
    resolvedDevice,
    reply: [
      `Likely issue: ${entry.issue}.`,
      'Quick checks:',
      ...entry.quickChecks.map((s) => `- ${s}`),
      'Steps:',
      ...entry.steps.map((s, i) => `${i + 1}. ${s}`),
      'If this does not resolve it, contact support for guided diagnostics.',
    ].join('\n'),
    match: entry.issue,
  }
}

const buildChannelReply = ({ channel, message, device }) => {
  const base = buildBaseReply({ message, device })
  if (channel === 'whatsapp') {
    return {
      ...base,
      reply: ['Hello, thanks for contacting Smart Repair.', base.reply, 'Reply with device model to continue.'].join(
        '\n\n',
      ),
    }
  }
  if (channel === 'email') {
    return {
      ...base,
      reply: [
        'Hello,',
        '',
        'Thank you for contacting Smart Repair support.',
        '',
        base.reply,
        '',
        'Please reply with your device model, issue history, and any error code.',
        '',
        'Best regards,',
        'Smart Repair Support',
      ].join('\n'),
    }
  }
  return base
}

const toJson = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  })
  res.end(JSON.stringify(data))
}

const readJsonBody = async (req) => {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  return JSON.parse(raw)
}

const normalizeE164Like = (input = '') => {
  const cleaned = String(input).replace(/[^\d+]/g, '')
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`
}

const sendWhatsAppTwilio = async ({ to, message }) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const fromWhatsApp = process.env.TWILIO_WHATSAPP_FROM

  if (!accountSid || !authToken || !fromWhatsApp) {
    return { status: 'mocked', provider: 'twilio', reason: 'Missing Twilio env variables.' }
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`
  const body = new URLSearchParams({
    To: `whatsapp:${normalizeE164Like(to)}`,
    From: fromWhatsApp.startsWith('whatsapp:') ? fromWhatsApp : `whatsapp:${fromWhatsApp}`,
    Body: message,
  })

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  })

  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload?.message || 'Twilio WhatsApp send failed.')
  }

  return { status: 'sent', provider: 'twilio', messageId: payload?.sid || null, raw: payload }
}

const sendWhatsAppMeta = async ({ to, message }) => {
  const token = process.env.WHATSAPP_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

  if (!token || !phoneNumberId) {
    return { status: 'mocked', provider: 'meta', reason: 'Missing WhatsApp Cloud API env variables.' }
  }

  const endpoint = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: normalizeE164Like(to).replace('+', ''),
      type: 'text',
      text: { body: message },
    }),
  })

  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload?.error?.message || 'Meta WhatsApp send failed.')
  }

  return { status: 'sent', provider: 'meta', messageId: payload?.messages?.[0]?.id || null, raw: payload }
}

const sendWhatsApp = async ({ to, message, provider }) => {
  const resolvedProvider = provider || process.env.WHATSAPP_PROVIDER || 'twilio'
  if (resolvedProvider === 'meta') return sendWhatsAppMeta({ to, message })
  return sendWhatsAppTwilio({ to, message })
}

const sendEmailResend = async ({ to, subject, text }) => {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM

  if (!apiKey || !from) {
    return { status: 'mocked', provider: 'resend', reason: 'Missing Resend env variables.' }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, text }),
  })

  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload?.message || 'Resend email send failed.')
  }
  return { status: 'sent', provider: 'resend', messageId: payload?.id || null, raw: payload }
}

const sendEmailSendgrid = async ({ to, subject, text }) => {
  const apiKey = process.env.SENDGRID_API_KEY
  const from = process.env.EMAIL_FROM

  if (!apiKey || !from) {
    return { status: 'mocked', provider: 'sendgrid', reason: 'Missing SendGrid env variables.' }
  }

  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [{ type: 'text/plain', value: text }],
    }),
  })

  if (!response.ok) {
    const payload = await response.text()
    throw new Error(payload || 'SendGrid email send failed.')
  }
  return { status: 'sent', provider: 'sendgrid', messageId: null }
}

const sendEmail = async ({ to, subject, text, provider }) => {
  const resolvedProvider = provider || process.env.EMAIL_PROVIDER || 'resend'
  if (resolvedProvider === 'sendgrid') return sendEmailSendgrid({ to, subject, text })
  return sendEmailResend({ to, subject, text })
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      return toJson(res, 204, {})
    }

    if (req.method === 'GET' && req.url === '/health') {
      return toJson(res, 200, { ok: true, service: APP_NAME, port: PORT })
    }

    if (req.method !== 'POST') {
      return toJson(res, 404, { error: 'Not found' })
    }

    if (req.url === '/api/ai/reply') {
      const body = await readJsonBody(req)
      const channel = body.channel || 'general'
      const message = String(body.message || '')
      const device = body.device || undefined

      const result = buildChannelReply({ channel, message, device })
      return toJson(res, 200, {
        ok: true,
        channel,
        reply: result.reply,
        detectedDevice: result.resolvedDevice,
        matchedIssue: result.match,
      })
    }

    if (req.url === '/api/outbound/whatsapp') {
      const body = await readJsonBody(req)
      const to = String(body.to || '').trim()
      const message = String(body.message || '').trim()
      if (!to || !message) {
        return toJson(res, 400, { ok: false, error: '`to` and `message` are required.' })
      }

      const delivery = await sendWhatsApp({
        to,
        message,
        provider: body.provider || undefined,
      })
      return toJson(res, 200, { ok: true, delivery })
    }

    if (req.url === '/api/outbound/email') {
      const body = await readJsonBody(req)
      const to = String(body.to || '').trim()
      const subject = String(body.subject || 'Smart Repair Support').trim()
      const text = String(body.text || '').trim()
      if (!to || !text) {
        return toJson(res, 400, { ok: false, error: '`to` and `text` are required.' })
      }

      const delivery = await sendEmail({
        to,
        subject,
        text,
        provider: body.provider || undefined,
      })
      return toJson(res, 200, { ok: true, delivery })
    }

    if (req.url === '/api/support/automate') {
      const body = await readJsonBody(req)
      const channel = body.channel
      const message = String(body.message || '')
      const device = body.device || undefined
      const destination = String(body.destination || '').trim()
      const provider = body.provider || undefined
      const subject = String(body.subject || 'Smart Repair Support').trim()

      if (!channel || !message || !destination) {
        return toJson(res, 400, {
          ok: false,
          error: '`channel`, `message`, and `destination` are required.',
        })
      }

      const ai = buildChannelReply({ channel, message, device })

      if (channel === 'whatsapp') {
        const delivery = await sendWhatsApp({ to: destination, message: ai.reply, provider })
        return toJson(res, 200, { ok: true, ai, delivery })
      }
      if (channel === 'email') {
        const delivery = await sendEmail({ to: destination, subject, text: ai.reply, provider })
        return toJson(res, 200, { ok: true, ai, delivery })
      }
      return toJson(res, 400, { ok: false, error: "channel must be 'whatsapp' or 'email'." })
    }

    return toJson(res, 404, { error: 'Not found' })
  } catch (error) {
    return toJson(res, 500, {
      ok: false,
      error: error instanceof Error ? error.message : 'Unexpected error.',
    })
  }
})

server.listen(PORT, () => {
  console.log(`${APP_NAME} listening on http://localhost:${PORT}`)
})
