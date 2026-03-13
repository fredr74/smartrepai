import { useEffect, useMemo, useState } from 'react'
import { Bot, Copy, Mail, MessageCircleMore, Phone, RefreshCcw, Sparkles } from 'lucide-react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { deviceLabels, knowledgeBase, type DeviceCategory } from '../data/assistKnowledge'
import {
  automateReplyAndSend,
  generateAiReply,
} from '../services/supportAutomation'

const WHATSAPP_NUMBER = '254769752601'
const SUPPORT_PHONE = '+254 769752601'
const SUPPORT_EMAIL = 'leonceodhiambo@gmail.com'

const FALLBACK_TEXT = {
  general: 'Describe your issue and include the device model and any error code.',
  whatsapp: 'Generate a WhatsApp-ready auto-reply for a customer query.',
  email: 'Generate an email-ready auto-reply for a customer query.',
}

const fallbackByDevice: Record<DeviceCategory, string[]> = {
  phone: ['Restart the device.', 'Try another charger and cable.', 'Check for software updates.'],
  laptop: ['Restart and unplug accessories.', 'Close heavy apps.', 'Install pending updates.'],
  computer: ['Check all cables.', 'Try a different monitor.', 'Look for error lights or beeps.'],
  tablet: ['Charge for 30 minutes.', 'Restart the tablet.', 'Update the system software.'],
  printer: ['Confirm paper and toner.', 'Restart the printer.', 'Reconnect USB or Wi-Fi.'],
  router: ['Power cycle modem/router.', 'Check WAN cable.', 'Confirm ISP is up.'],
  other: ['Share device model, symptoms, and any error message.'],
}

const deviceAliases: Record<DeviceCategory, string[]> = {
  phone: ['phone', 'mobile', 'android', 'iphone', 'ios', 'samsung', 'tecno', 'infinix'],
  laptop: ['laptop', 'notebook', 'macbook', 'keyboard', 'trackpad'],
  computer: ['computer', 'desktop', 'pc', 'monitor', 'cpu', 'windows tower'],
  tablet: ['tablet', 'ipad'],
  printer: ['printer', 'toner', 'cartridge', 'print'],
  router: ['router', 'wifi', 'wi fi', 'internet', 'modem'],
  other: [],
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const scoreEntry = (entry: (typeof knowledgeBase)[number], query: string, deviceHint?: DeviceCategory) => {
  const haystack = normalize(query)
  let score = 0
  entry.keywords.forEach((keyword) => {
    if (haystack.includes(normalize(keyword))) score += 3
  })
  if (deviceHint && entry.device === deviceHint) score += 2
  if (haystack.includes(entry.device)) score += 1
  return score
}

const detectDeviceFromText = (text: string): DeviceCategory => {
  const query = normalize(text)
  let bestDevice: DeviceCategory = 'other'
  let bestScore = 0

  ;(Object.keys(deviceAliases) as DeviceCategory[]).forEach((device) => {
    const score = deviceAliases[device].reduce((total, word) => {
      return total + (query.includes(normalize(word)) ? 1 : 0)
    }, 0)
    if (score > bestScore) {
      bestScore = score
      bestDevice = device
    }
  })

  return bestScore > 0 ? bestDevice : 'other'
}

const buildHelpReply = (question: string, device: DeviceCategory) => {
  const query = question.trim()
  const bestMatch = knowledgeBase
    .map((entry) => ({ entry, score: scoreEntry(entry, query, device) }))
    .sort((a, b) => b.score - a.score)[0]

  if (!query) return FALLBACK_TEXT.general

  if (!bestMatch || bestMatch.score <= 0) {
    return [
      `I do not have an exact match yet. Start with this ${deviceLabels[device]} checklist:`,
      ...fallbackByDevice[device].map((step, index) => `${index + 1}. ${step}`),
      'If this does not help, use WhatsApp, phone, or email support below.',
    ].join('\n')
  }

  const { entry } = bestMatch
  return [
    `Likely issue: ${entry.issue}.`,
    'Quick checks:',
    ...entry.quickChecks.map((check) => `- ${check}`),
    'Steps:',
    ...entry.steps.map((step, index) => `${index + 1}. ${step}`),
    'If this does not resolve it, contact support directly below.',
  ].join('\n')
}

const buildChannelReply = (
  customerQuery: string,
  channel: 'whatsapp' | 'email',
  device: DeviceCategory,
) => {
  if (!customerQuery.trim()) {
    return channel === 'whatsapp' ? FALLBACK_TEXT.whatsapp : FALLBACK_TEXT.email
  }

  const baseReply = buildHelpReply(customerQuery, device)
  if (channel === 'whatsapp') {
    return [
      'Hello, thanks for contacting Smart Repair.',
      baseReply,
      'Reply here with your device model, and we will continue immediately.',
    ].join('\n\n')
  }

  return [
    'Subject: Smart Repair Support Response',
    '',
    'Hello,',
    '',
    'Thank you for contacting Smart Repair support.',
    '',
    baseReply,
    '',
    'Please reply with your device model, issue history, and any error code so we can assist further.',
    '',
    'Best regards,',
    'Smart Repair Support',
  ].join('\n')
}

export function HelpCenterScreen() {
  const [question, setQuestion] = useState('')
  const [device, setDevice] = useState<DeviceCategory>('phone')
  const [reply, setReply] = useState('Ask a question and the AI support assistant will respond here.')

  const [automationEnabled, setAutomationEnabled] = useState(true)
  const [autoDetectDevice, setAutoDetectDevice] = useState(true)

  const [whatsAppCustomerQuery, setWhatsAppCustomerQuery] = useState('')
  const [whatsAppCustomerTo, setWhatsAppCustomerTo] = useState('')
  const [emailCustomerQuery, setEmailCustomerQuery] = useState('')
  const [emailCustomerTo, setEmailCustomerTo] = useState('')
  const [whatsAppAiReply, setWhatsAppAiReply] = useState(FALLBACK_TEXT.whatsapp)
  const [emailAiReply, setEmailAiReply] = useState(FALLBACK_TEXT.email)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'wa' | 'email'>('idle')
  const [apiStatus, setApiStatus] = useState('No API action yet.')
  const [apiBusy, setApiBusy] = useState(false)

  const devices = useMemo(() => Object.keys(deviceLabels) as DeviceCategory[], [])
  const waLinkWithReply = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsAppAiReply)}`
  const emailLinkWithReply = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    'Smart Repair Support Reply',
  )}&body=${encodeURIComponent(emailAiReply)}`

  useEffect(() => {
    if (!automationEnabled) return
    setWhatsAppAiReply(buildChannelReply(whatsAppCustomerQuery, 'whatsapp', device))
  }, [automationEnabled, whatsAppCustomerQuery, device])

  useEffect(() => {
    if (!automationEnabled) return
    setEmailAiReply(buildChannelReply(emailCustomerQuery, 'email', device))
  }, [automationEnabled, emailCustomerQuery, device])

  useEffect(() => {
    if (!autoDetectDevice) return
    const combined = [question, whatsAppCustomerQuery, emailCustomerQuery].join(' ')
    const detected = detectDeviceFromText(combined)
    if (detected !== 'other') setDevice(detected)
  }, [autoDetectDevice, question, whatsAppCustomerQuery, emailCustomerQuery])

  const copyToClipboard = async (content: string, channel: 'wa' | 'email') => {
    if (!content.trim()) return
    try {
      await navigator.clipboard.writeText(content)
      setCopyStatus(channel)
      setTimeout(() => setCopyStatus('idle'), 1500)
    } catch {
      setCopyStatus('idle')
    }
  }

  const runApiAction = async (action: () => Promise<void>) => {
    setApiBusy(true)
    try {
      await action()
    } catch (error) {
      setApiStatus(error instanceof Error ? error.message : 'API request failed.')
    } finally {
      setApiBusy(false)
    }
  }

  return (
    <ScreenContainer className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">Help Center</h2>
        <p className="text-sm text-secondary">
          Automated support workflows with direct WhatsApp, email, and phone channels.
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">Automation Controls</p>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <Sparkles size={14} />
            {automationEnabled ? 'Automation Active' : 'Automation Paused'}
          </div>
        </div>
        <label className="flex items-center justify-between rounded-xl border border-subtle px-3 py-2">
          <span className="text-sm text-ink">Auto-generate WhatsApp and Email drafts</span>
          <input
            type="checkbox"
            className="h-5 w-5 accent-primary"
            checked={automationEnabled}
            onChange={(event) => setAutomationEnabled(event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between rounded-xl border border-subtle px-3 py-2">
          <span className="text-sm text-ink">Auto-detect device from customer text</span>
          <input
            type="checkbox"
            className="h-5 w-5 accent-primary"
            checked={autoDetectDevice}
            onChange={(event) => setAutoDetectDevice(event.target.checked)}
          />
        </label>
        <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-600">{apiStatus}</div>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-ink">Support Channels</p>
        <Button asChild className="w-full justify-start" variant="secondary">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center gap-2"
          >
            <MessageCircleMore size={18} />
            WhatsApp Support
          </a>
        </Button>
        <Button asChild className="w-full justify-start" variant="secondary">
          <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex w-full items-center gap-2">
            <Mail size={18} />
            Email Support
          </a>
        </Button>
        <Button asChild className="w-full justify-start" variant="secondary">
          <a
            href={`tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`}
            className="inline-flex w-full items-center gap-2"
          >
            <Phone size={18} />
            Phone Support
          </a>
        </Button>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-ink">AI Support Assistant</p>
        <div className="flex flex-wrap gap-2">
          {devices.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setDevice(item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                item === device
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-subtle text-secondary'
              }`}
            >
              {deviceLabels[item]}
            </button>
          ))}
        </div>
        <textarea
          className="min-h-[110px] w-full rounded-xl border border-subtle px-3 py-2 text-sm"
          placeholder="Type your support question..."
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <Button onClick={() => setReply(buildHelpReply(question, device))}>
          <Bot size={16} />
          Ask AI
        </Button>
        <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
          <p className="whitespace-pre-line">{reply}</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-ink">WhatsApp AI Automation</p>
        <textarea
          className="min-h-[90px] w-full rounded-xl border border-subtle px-3 py-2 text-sm"
          placeholder="Paste customer WhatsApp query..."
          value={whatsAppCustomerQuery}
          onChange={(event) => setWhatsAppCustomerQuery(event.target.value)}
        />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setWhatsAppAiReply(buildChannelReply(whatsAppCustomerQuery, 'whatsapp', device))}
          >
            <RefreshCcw size={16} />
            Regenerate
          </Button>
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => copyToClipboard(whatsAppAiReply, 'wa')}
          >
            <Copy size={16} />
            {copyStatus === 'wa' ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <Button
          variant="ghost"
          onClick={() =>
            runApiAction(async () => {
              const response = await generateAiReply({
                channel: 'whatsapp',
                message: whatsAppCustomerQuery,
                device,
              })
              setWhatsAppAiReply(response.reply)
              setApiStatus(
                response.matchedIssue
                  ? `WhatsApp AI reply generated. Match: ${response.matchedIssue}.`
                  : 'WhatsApp AI reply generated from fallback logic.',
              )
            })
          }
          disabled={apiBusy}
        >
          <Bot size={16} />
          {apiBusy ? 'Working...' : 'Generate via API'}
        </Button>
        <input
          className="min-h-[44px] w-full rounded-xl border border-subtle px-3 text-sm"
          placeholder="Customer WhatsApp number (e.g. +2547...)"
          value={whatsAppCustomerTo}
          onChange={(event) => setWhatsAppCustomerTo(event.target.value)}
        />
        <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
          <p className="whitespace-pre-line">{whatsAppAiReply}</p>
        </div>
        <Button
          variant="secondary"
          disabled={apiBusy || !whatsAppCustomerTo.trim()}
          onClick={() =>
            runApiAction(async () => {
              const result = await automateReplyAndSend({
                channel: 'whatsapp',
                message: whatsAppCustomerQuery || whatsAppAiReply,
                device,
                destination: whatsAppCustomerTo,
              })
              setWhatsAppAiReply(result.ai.reply)
              setApiStatus(
                result.delivery.status === 'sent'
                  ? 'WhatsApp message sent via provider.'
                  : `WhatsApp mocked: ${result.delivery.reason || 'Provider credentials missing.'}`,
              )
            })
          }
        >
          {apiBusy ? 'Working...' : 'Send via API'}
        </Button>
        <Button asChild className="w-full justify-start" variant="secondary">
          <a href={waLinkWithReply} target="_blank" rel="noreferrer">
            Send AI Reply in WhatsApp
          </a>
        </Button>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold text-ink">Email AI Automation</p>
        <textarea
          className="min-h-[90px] w-full rounded-xl border border-subtle px-3 py-2 text-sm"
          placeholder="Paste customer email query..."
          value={emailCustomerQuery}
          onChange={(event) => setEmailCustomerQuery(event.target.value)}
        />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setEmailAiReply(buildChannelReply(emailCustomerQuery, 'email', device))}
          >
            <RefreshCcw size={16} />
            Regenerate
          </Button>
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => copyToClipboard(emailAiReply, 'email')}
          >
            <Copy size={16} />
            {copyStatus === 'email' ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <Button
          variant="ghost"
          onClick={() =>
            runApiAction(async () => {
              const response = await generateAiReply({
                channel: 'email',
                message: emailCustomerQuery,
                device,
              })
              setEmailAiReply(response.reply)
              setApiStatus(
                response.matchedIssue
                  ? `Email AI reply generated. Match: ${response.matchedIssue}.`
                  : 'Email AI reply generated from fallback logic.',
              )
            })
          }
          disabled={apiBusy}
        >
          <Bot size={16} />
          {apiBusy ? 'Working...' : 'Generate via API'}
        </Button>
        <input
          className="min-h-[44px] w-full rounded-xl border border-subtle px-3 text-sm"
          placeholder="Customer email address"
          value={emailCustomerTo}
          onChange={(event) => setEmailCustomerTo(event.target.value)}
        />
        <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
          <p className="whitespace-pre-line">{emailAiReply}</p>
        </div>
        <Button
          variant="secondary"
          disabled={apiBusy || !emailCustomerTo.trim()}
          onClick={() =>
            runApiAction(async () => {
              const result = await automateReplyAndSend({
                channel: 'email',
                message: emailCustomerQuery || emailAiReply,
                device,
                destination: emailCustomerTo,
                subject: 'Smart Repair Support',
              })
              setEmailAiReply(result.ai.reply)
              setApiStatus(
                result.delivery.status === 'sent'
                  ? 'Email sent via provider.'
                  : `Email mocked: ${result.delivery.reason || 'Provider credentials missing.'}`,
              )
            })
          }
        >
          {apiBusy ? 'Working...' : 'Send via API'}
        </Button>
        <Button asChild className="w-full justify-start" variant="secondary">
          <a href={emailLinkWithReply}>Send AI Reply in Email</a>
        </Button>
      </Card>
    </ScreenContainer>
  )
}
