import { useMemo, useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { generateAiReply, type ReplyChannel } from '../services/supportAutomation'

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
}

const quickPrompts = [
  'My laptop is overheating after 10 minutes.',
  'Phone not charging unless cable is tilted.',
  'Computer turns on but shows no display.',
  'Tablet battery drains too fast.',
]

export function UserAiHelpScreen() {
  const [channel, setChannel] = useState<ReplyChannel>('general')
  const [device, setDevice] = useState('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi, I am your AI Help Assistant. Describe your issue and I will guide you step by step.',
    },
  ])

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    }
    setMessages((current) => [...current, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await generateAiReply({
        channel,
        message: text,
        device: device.trim() || undefined,
      })

      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: response.reply,
      }
      setMessages((current) => [...current, assistantMessage])
    } catch (error) {
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text:
          error instanceof Error
            ? `I could not reach the support service: ${error.message}`
            : 'I could not reach the support service. Please try again.',
      }
      setMessages((current) => [...current, assistantMessage])
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <div>
          <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">AI Assistant Help</h2>
          <p className="mt-2 text-base text-secondary md:text-lg">
            Get instant troubleshooting guidance before visiting a repair station.
          </p>
        </div>

        <Card className="mt-5 space-y-4 bg-slate-50 p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block text-secondary">Channel</span>
              <select
                className="h-11 w-full rounded-xl border border-subtle bg-white px-3 text-sm"
                value={channel}
                onChange={(event) => setChannel(event.target.value as ReplyChannel)}
              >
                <option value="general">General</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-secondary">Device (optional)</span>
              <input
                className="h-11 w-full rounded-xl border border-subtle bg-white px-3 text-sm"
                placeholder="e.g. MacBook Pro / iPhone 12"
                value={device}
                onChange={(event) => setDevice(event.target.value)}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-full bg-white px-3 py-1 text-xs text-secondary hover:bg-slate-100"
                onClick={() => setInput(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </Card>

        <Card className="mt-5 space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`rounded-2xl p-3 text-sm ${
                message.role === 'assistant'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-blue-50 text-blue-700'
              }`}
            >
              <div className="mb-1 flex items-center gap-2">
                <Badge tone={message.role === 'assistant' ? 'info' : 'neutral'}>
                  {message.role === 'assistant' ? (
                    <span className="inline-flex items-center gap-1">
                      <Bot size={12} />
                      AI
                    </span>
                  ) : (
                    'You'
                  )}
                </Badge>
              </div>
              <p className="whitespace-pre-line">{message.text}</p>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-2">
            <input
              className="min-h-[44px] flex-1 rounded-xl border border-subtle px-4 text-sm"
              placeholder="Ask the AI assistant for help..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void sendMessage()
                }
              }}
            />
            <Button disabled={!canSend} onClick={sendMessage}>
              <Send size={14} />
              {loading ? 'Thinking...' : 'Send'}
            </Button>
          </div>
        </Card>
      </section>
    </ScreenContainer>
  )
}
