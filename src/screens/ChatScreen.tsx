import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { deviceLabels, knowledgeBase, type DeviceCategory } from '../data/assistKnowledge'

type Attachment = {
  id: string
  url: string
  kind: 'image' | 'video'
  name: string
}

type Message = {
  id: string
  role: 'assistant' | 'user'
  text: string
  attachments?: Attachment[]
}

const quickPrompts = [
  'My phone will not turn on',
  'Laptop is slow and freezing',
  'Tablet battery drains fast',
  'Desktop has power but no display',
  'Wi-Fi connected but no internet',
]

const fallbackSteps: Record<DeviceCategory, string[]> = {
  phone: [
    'Restart the device and check for low battery.',
    'Try a different charger and cable.',
    'Check storage and update the OS.',
  ],
  laptop: [
    'Restart and disconnect all accessories.',
    'Check storage space and background apps.',
    'Run updates and a malware scan.',
  ],
  computer: [
    'Check display cables and power.',
    'Test with another monitor or cable.',
    'Listen for beep codes or error LEDs.',
  ],
  tablet: [
    'Restart and charge for 30 minutes.',
    'Close heavy apps and update the OS.',
    'Test with another charger.',
  ],
  printer: [
    'Check paper and ink/toner.',
    'Power cycle and clear the print queue.',
    'Reconnect USB/Wi-Fi.',
  ],
  router: [
    'Power cycle modem and router.',
    'Confirm WAN cable connection.',
    'Check ISP status.',
  ],
  other: ['Describe the issue, any sounds/lights, and recent changes.'],
}

const initialMessages: Message[] = [
  {
    id: 'intro',
    role: 'assistant',
    text:
      'Hi! I am your Smart Repair Assistant. Ask about phones, laptops, computers, tablets, routers, printers, and more. You can also attach a photo or video and I will guide you through fixes step by step.',
  },
]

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
    if (haystack.includes(normalize(keyword))) {
      score += 3
    }
  })
  if (deviceHint && entry.device === deviceHint) score += 2
  if (haystack.includes(entry.device)) score += 1
  return score
}

const buildReply = (
  userText: string,
  deviceHint: DeviceCategory,
  attachments: Attachment[],
) => {
  const trimmed = userText.trim()
  const bestMatch = knowledgeBase
    .map((entry) => ({ entry, score: scoreEntry(entry, trimmed, deviceHint) }))
    .sort((a, b) => b.score - a.score)[0]

  const hasMatch = bestMatch && bestMatch.score > 0
  const entry = hasMatch ? bestMatch.entry : null

  const lines: string[] = []
  if (entry) {
    lines.push(`Issue detected: ${entry.issue}.`)
    if (entry.quickChecks.length) {
      lines.push('Quick checks:')
      entry.quickChecks.forEach((step) => lines.push(`- ${step}`))
    }
    lines.push('Step-by-step:')
    entry.steps.forEach((step, index) => lines.push(`${index + 1}. ${step}`))
    if (entry.safety?.length) {
      lines.push('Safety notes:')
      entry.safety.forEach((note) => lines.push(`- ${note}`))
    }
    if (entry.escalate?.length) {
      lines.push('When to bring it in:')
      entry.escalate.forEach((note) => lines.push(`- ${note}`))
    }
  } else {
    lines.push(
      `I did not find an exact match yet, but here is a safe starting checklist for your ${deviceLabels[deviceHint]}.`,
    )
    fallbackSteps[deviceHint].forEach((step, index) => lines.push(`${index + 1}. ${step}`))
  }

  if (attachments.length) {
    const mediaTypes = [...new Set(attachments.map((item) => item.kind))].join(' and ')
    lines.push(
      `I received your ${mediaTypes}. In this offline demo I cannot auto-diagnose the media yet, but I will guide you with targeted steps. Tell me what you see, smell, or hear, and any error message.`,
    )
  }

  if (!trimmed) {
    lines.push('Tell me the device model, what happened, and when it started.')
  } else {
    lines.push('If this does not solve it, share the model and any error code.')
  }

  return lines.join('\n')
}

export function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [deviceHint, setDeviceHint] = useState<DeviceCategory>('phone')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const videoInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      attachments.forEach((attachment) => URL.revokeObjectURL(attachment.url))
    }
  }, [attachments])

  const canSend = input.trim().length > 0 || attachments.length > 0

  const deviceChips = useMemo(
    () => (Object.keys(deviceLabels) as DeviceCategory[]),
    [],
  )

  const handleFiles = (files: FileList | null, kind: 'image' | 'video') => {
    if (!files?.length) return
    const next = Array.from(files).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      url: URL.createObjectURL(file),
      kind,
      name: file.name,
    }))
    setAttachments((prev) => [...prev, ...next])
  }

  const handleSend = () => {
    if (!canSend) return
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: input.trim() || 'Shared media for analysis.',
      attachments,
    }
    const reply: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: buildReply(input, deviceHint, attachments),
    }
    setMessages((prev) => [...prev, userMessage, reply])
    setInput('')
    setAttachments([])
  }

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target) URL.revokeObjectURL(target.url)
      return prev.filter((item) => item.id !== id)
    })
  }

  return (
    <ScreenContainer className="flex min-h-[70vh] flex-col gap-4">
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">AI Repair Assistant</h2>
        <p className="text-sm text-secondary">
          Predefined repair knowledge base with guided steps for phones, laptops, computers,
          tablets, routers, printers, and more.
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {deviceChips.map((device) => (
            <button
              key={device}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                deviceHint === device
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-subtle text-secondary hover:border-blue-200 hover:bg-blue-50/40'
              }`}
              type="button"
              onClick={() => setDeviceHint(device)}
            >
              {deviceLabels[device]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-slate-600 transition hover:bg-slate-200"
              onClick={() => setInput(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex-1 space-y-4">
        <div className="space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`space-y-2 rounded-2xl p-3 text-sm ${
                message.role === 'assistant'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-blue-50 text-blue-700'
              }`}
            >
              <p className="whitespace-pre-line">{message.text}</p>
              {message.attachments?.length ? (
                <div className="grid grid-cols-2 gap-2">
                  {message.attachments.map((attachment) =>
                    attachment.kind === 'image' ? (
                      <img
                        key={attachment.id}
                        src={attachment.url}
                        alt={attachment.name}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <video
                        key={attachment.id}
                        src={attachment.url}
                        className="h-24 w-full rounded-xl object-cover"
                        controls
                      />
                    ),
                  )}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      {attachments.length ? (
        <Card className="space-y-3">
          <div className="text-xs font-medium text-secondary">Attachments</div>
          <div className="grid grid-cols-2 gap-2">
            {attachments.map((attachment) => (
              <div key={attachment.id} className="space-y-2 rounded-xl bg-slate-50 p-2">
                {attachment.kind === 'image' ? (
                  <img
                    src={attachment.url}
                    alt={attachment.name}
                    className="h-24 w-full rounded-lg object-cover"
                  />
                ) : (
                  <video src={attachment.url} className="h-24 w-full rounded-lg object-cover" />
                )}
                <button
                  type="button"
                  className="w-full text-xs text-red-500"
                  onClick={() => removeAttachment(attachment.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => imageInputRef.current?.click()}>
            Take or Upload Photo
          </Button>
          <Button variant="secondary" onClick={() => videoInputRef.current?.click()}>
            Record or Upload Video
          </Button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => handleFiles(event.target.files, 'image')}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => handleFiles(event.target.files, 'video')}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            className="min-h-[44px] flex-1 rounded-xl border border-subtle px-4 text-sm"
            placeholder="Describe the problem or ask a question..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <Button size="sm" disabled={!canSend} onClick={handleSend}>
            Send
          </Button>
        </div>
      </div>
    </ScreenContainer>
  )
}
