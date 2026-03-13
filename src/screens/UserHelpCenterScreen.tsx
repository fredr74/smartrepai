import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Mail,
  MessageCircle,
  Phone,
  Search,
  SquareChartGantt,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'

const faqs = [
  {
    id: 'faq-1',
    question: 'How do I create a repair ticket quickly?',
    answer:
      'From your dashboard, tap "New Ticket" or use Voice Assistant. Fill in device and issue summary, then submit.',
  },
  {
    id: 'faq-2',
    question: 'How can I track ticket status updates?',
    answer:
      'Open Tickets from the bottom tabs. You can filter Open and Completed tickets and tap any ticket for details.',
  },
  {
    id: 'faq-3',
    question: 'What should I do before bringing my device to a station?',
    answer:
      'Back up important data, remove personal accounts if possible, and share any error messages in your ticket notes.',
  },
  {
    id: 'faq-4',
    question: 'Can I get troubleshooting help before visiting a station?',
    answer:
      'Yes. Open AI Assistant Help and describe the issue. You will get guided troubleshooting steps instantly.',
  },
]

export function UserHelpCenterScreen() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null)

  const filteredFaqs = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return faqs
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(term) || faq.answer.toLowerCase().includes(term),
    )
  }, [query])

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-slate-200 bg-slate-100/80 p-5 shadow-soft md:p-8">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-700 text-white shadow-lg shadow-blue-300/60">
            <SquareChartGantt size={19} />
          </div>
          <div>
            <h2 className="font-heading text-3xl font-semibold text-slate-900">Help Center</h2>
            <p className="mt-1 text-base text-slate-500">Find answers and get support</p>
          </div>
        </div>

        <div className="relative mt-8">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="h-14 w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 text-[15px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500"
            placeholder="Search for help..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate('/user/ai-help')}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-violet-100 text-violet-600">
              <MessageCircle size={22} />
            </div>
            <p className="text-lg font-semibold text-slate-900">Chat with AI</p>
            <p className="mt-1 text-sm text-slate-500">Get instant answers</p>
          </button>

          <a
            href="https://wa.me/254769752601"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
              <MessageCircle size={22} />
            </div>
            <p className="text-lg font-semibold text-slate-900">WhatsApp Support</p>
            <p className="mt-1 text-sm text-slate-500">+254 769752601</p>
          </a>

          <a
            href="mailto:leonceodhiambo@gmail.com"
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-blue-100 text-blue-600">
              <Mail size={22} />
            </div>
            <p className="text-lg font-semibold text-slate-900">Email Support</p>
            <p className="mt-1 break-all text-sm text-slate-500">leonceodhiambo@gmail.com</p>
          </a>

          <a
            href="tel:+2547697526090"
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
              <Phone size={22} />
            </div>
            <p className="text-lg font-semibold text-slate-900">Phone Support</p>
            <p className="mt-1 text-sm text-slate-500">+254 7697526090</p>
          </a>
        </div>

        <Card className="mt-6 space-y-3 border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <CircleHelp size={18} />
            <p className="text-3xl font-semibold text-slate-900">Frequently Asked Questions</p>
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">VOTING</p>
          {filteredFaqs.length ? (
            filteredFaqs.map((faq) => {
              const open = openFaqId === faq.id
              return (
                <div key={faq.id} className="rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                    onClick={() => setOpenFaqId((current) => (current === faq.id ? null : faq.id))}
                  >
                    <span className="text-base font-medium text-slate-900">{faq.question}</span>
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {open ? <p className="px-4 pb-4 text-sm text-slate-600">{faq.answer}</p> : null}
                </div>
              )
            })
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 p-3 text-sm text-slate-500">
              No help topics matched your search.
            </p>
          )}
        </Card>
      </section>
    </ScreenContainer>
  )
}
