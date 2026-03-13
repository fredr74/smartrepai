import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Mic, MicOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../context/StoreContext'

export function UserVoiceAssistantScreen() {
  const { user } = useAuth()
  const { customers, repairs, addCustomer, addRepair } = useStore()
  const navigate = useNavigate()
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const [deviceName, setDeviceName] = useState('')
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const customerForUser = useMemo(() => {
    const email = user?.email?.toLowerCase()
    if (!email) return null
    return customers.find((customer) => customer.email.toLowerCase() === email) ?? null
  }, [customers, user?.email])

  useEffect(() => {
    if (!user?.email || customerForUser) return

    const nextIndex =
      customers.reduce((highest, customer) => {
        const parsed = Number(customer.id.replace('C-', ''))
        return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
      }, 0) + 1
    const profileName = user.email.split('@')[0].replace(/[._-]/g, ' ')
    const normalizedName =
      profileName
        .split(' ')
        .filter(Boolean)
        .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
        .join(' ') || 'Customer'

    addCustomer({
      id: `C-${String(nextIndex).padStart(3, '0')}`,
      name: normalizedName,
      email: user.email,
      phone: '+254 700 000 000',
      address: 'Nakuru, Kenya',
      notes: 'Auto-generated from customer self-registration.',
    })
  }, [addCustomer, customerForUser, customers, user?.email])

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setIsSupported(false)
      return
    }

    setIsSupported(true)
    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.continuous = true

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalChunk = ''
      let interimChunk = ''

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        const text = result[0]?.transcript ?? ''
        if (result.isFinal) {
          finalChunk += `${text} `
        } else {
          interimChunk += text
        }
      }

      if (finalChunk.trim()) {
        setTranscript((current) => `${current}${finalChunk}`.trim())
      }
      setInterimTranscript(interimChunk.trim())
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setErrorMessage(
        event.error === 'not-allowed'
          ? 'Microphone permission denied. Please allow microphone access in your browser.'
          : `Voice capture error: ${event.error}`,
      )
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
      setInterimTranscript('')
    }

    recognitionRef.current = recognition

    return () => {
      recognition.onresult = null
      recognition.onerror = null
      recognition.onend = null
      recognition.stop()
      recognitionRef.current = null
    }
  }, [])

  const inferDeviceFromTranscript = (text: string) => {
    const normalized = text.toLowerCase()
    if (normalized.includes('iphone')) return 'iPhone'
    if (normalized.includes('samsung')) return 'Samsung Phone'
    if (normalized.includes('macbook')) return 'MacBook'
    if (normalized.includes('laptop')) return 'Laptop'
    if (normalized.includes('tablet') || normalized.includes('ipad')) return 'Tablet'
    if (
      normalized.includes('desktop') ||
      normalized.includes('computer') ||
      normalized.includes('pc')
    ) {
      return 'Desktop Computer'
    }
    return 'Unknown Device'
  }

  const inferPriority = (text: string) => {
    const normalized = text.toLowerCase()
    if (
      normalized.includes('urgent') ||
      normalized.includes('asap') ||
      normalized.includes('emergency') ||
      normalized.includes('not turning on') ||
      normalized.includes('wont turn on') ||
      normalized.includes("won't turn on")
    ) {
      return 'High'
    }
    return 'Medium'
  }

  const toggleListening = () => {
    setErrorMessage('')
    setSuccessMessage('')

    if (!recognitionRef.current || !isSupported) {
      setErrorMessage('Voice recognition is not available in this browser.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      return
    }

    try {
      setInterimTranscript('')
      recognitionRef.current.start()
      setIsListening(true)
    } catch {
      setErrorMessage('Unable to start voice capture. Please try again.')
      setIsListening(false)
    }
  }

  const createTicketFromVoice = () => {
    if (!customerForUser) {
      setErrorMessage('Customer profile is still preparing. Please try again in a moment.')
      return
    }

    const capturedText = `${transcript} ${interimTranscript}`.trim()
    if (!capturedText) {
      setErrorMessage('Please record your issue first before creating a ticket.')
      return
    }

    const nextIndex =
      repairs.reduce((highest, repair) => {
        const parsed = Number(repair.id.replace('R-', ''))
        return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
      }, 0) + 1

    const resolvedDevice = deviceName.trim() || inferDeviceFromTranscript(capturedText)

    addRepair({
      id: `R-${String(nextIndex).padStart(3, '0')}`,
      customerId: customerForUser.id,
      customerName: customerForUser.name,
      device: resolvedDevice,
      status: 'Pending',
      eta: 'Within 48 hours',
      priority: inferPriority(capturedText),
      technician: 'Auto-assigned',
      notes: `Voice report: ${capturedText}`,
    })

    setDeviceName('')
    setTranscript('')
    setInterimTranscript('')
    setErrorMessage('')
    setSuccessMessage('Ticket created successfully from your voice report.')
  }

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <div>
          <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Voice Assistant</h2>
          <p className="mt-2 text-base text-secondary md:text-lg">
            Report your repair issue by speaking - our AI will help
          </p>
        </div>

        <Card className="mt-8 bg-gradient-to-br from-blue-50 via-white to-teal-50 p-10">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <button
              type="button"
              className={`flex h-28 w-28 items-center justify-center rounded-full text-white shadow-soft transition ${
                isListening
                  ? 'bg-gradient-to-br from-red-500 to-rose-600 hover:scale-105'
                  : 'bg-gradient-to-br from-blue-600 to-teal-500 hover:scale-105'
              }`}
              onClick={toggleListening}
              disabled={!isSupported}
            >
              {isListening ? <MicOff size={26} /> : <Mic size={26} />}
            </button>
            <div>
              <p className="text-xl font-semibold text-ink">
                {isListening ? 'Listening...' : 'Describe Your Issue'}
              </p>
              <p className="text-sm text-secondary">
                {isSupported
                  ? 'Tap the microphone and describe the problem clearly.'
                  : 'Voice recognition is not supported in this browser.'}
              </p>
            </div>
            <Badge tone={isListening ? 'warning' : 'info'}>
              {isListening ? 'Recording' : 'Ready'}
            </Badge>
          </div>
        </Card>

        <div className="mt-6 space-y-4">
          <Input
            label="Device (optional if spoken)"
            placeholder="e.g. HP EliteBook / iPhone 13"
            value={deviceName}
            onChange={(event) => setDeviceName(event.target.value)}
          />

          <label className="flex w-full flex-col gap-2 text-sm text-ink">
            <span className="font-medium">Voice Transcript</span>
            <textarea
              className="min-h-[140px] rounded-xl border border-subtle bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              value={`${transcript}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim()}
              onChange={(event) => setTranscript(event.target.value)}
              placeholder="Your speech appears here. You can edit before creating a ticket."
            />
          </label>

          {errorMessage ? <p className="text-sm text-error">{errorMessage}</p> : null}
          {successMessage ? (
            <p className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={16} />
              {successMessage}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Button variant={isListening ? 'danger' : 'secondary'} onClick={toggleListening}>
              {isListening ? 'Stop Recording' : 'Start Recording'}
            </Button>
            <Button onClick={createTicketFromVoice}>Create Ticket</Button>
            <Button variant="ghost" onClick={() => navigate('/user/tickets')}>
              View Tickets
            </Button>
          </div>
        </div>
      </section>
    </ScreenContainer>
  )
}
