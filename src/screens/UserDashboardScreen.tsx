import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Compass,
  Menu,
  MapPin,
  Mic,
  Rocket,
  Search,
  Ticket,
  Wrench,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../context/StoreContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { workshops } from '../data/workshops'

type LocationState = {
  lat: number
  lng: number
}

const defaultLocation: LocationState = { lat: -1.286389, lng: 36.817223 }
const statusOrder = ['Pending', 'In Progress', 'Parts Ordered', 'Completed'] as const

const toRadians = (value: number) => (value * Math.PI) / 180

const haversineKm = (a: LocationState, b: LocationState) => {
  const radius = 6371
  const dLat = toRadians(b.lat - a.lat)
  const dLng = toRadians(b.lng - a.lng)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng
  return 2 * radius * Math.asin(Math.sqrt(h))
}

export function UserDashboardScreen() {
  const { signOut, user } = useAuth()
  const { customers, repairs, ensureCustomerForUser, addRepair, updateRepair, events, unreadCount, markAllEventsRead } = useStore()
  const navigate = useNavigate()

  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true)
  const [lastAutoSyncAt, setLastAutoSyncAt] = useState<Date>(new Date())
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [newDevice, setNewDevice] = useState('')
  const [newIssue, setNewIssue] = useState('')
  const [requestError, setRequestError] = useState('')
  const [userLocation, setUserLocation] = useState<LocationState>(defaultLocation)
  const [activityOpen, setActivityOpen] = useState(false)
  const [ticketQuery, setTicketQuery] = useState('')
  const [ticketFilter, setTicketFilter] = useState<'all' | 'open' | 'completed'>('all')
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const customerForUser = useMemo(() => {
    const email = user?.email?.toLowerCase()
    if (!email) return null
    return customers.find((customer) => customer.email.toLowerCase() === email) ?? null
  }, [customers, user?.email])

  useEffect(() => {
    if (!user?.email || customerForUser) return
    ensureCustomerForUser(user.email)
  }, [customerForUser, ensureCustomerForUser, user?.email])

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude })
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 7000 },
    )
  }, [])

  const activeCustomer = customerForUser
  const userRepairs = useMemo(() => {
    if (!activeCustomer) return []
    return repairs.filter(
      (repair) =>
        repair.customerId === activeCustomer.id || repair.customerName === activeCustomer.name,
    )
  }, [activeCustomer, repairs])

  useEffect(() => {
    const stored = localStorage.getItem('smartrepair.user.autoupdates')
    if (stored) {
      setAutoSyncEnabled(stored === 'true')
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('smartrepair.user.autoupdates', String(autoSyncEnabled))
  }, [autoSyncEnabled])

  const runAutoSyncNow = useCallback(() => {
    const nextRepair = userRepairs.find((repair) => repair.status !== 'Completed')
    if (!nextRepair) return

    const currentIndex = statusOrder.indexOf(nextRepair.status)
    const nextStatus = statusOrder[Math.min(currentIndex + 1, statusOrder.length - 1)]
    if (nextStatus !== nextRepair.status) {
      updateRepair(nextRepair.id, { status: nextStatus })
    }
    setLastAutoSyncAt(new Date())
  }, [updateRepair, userRepairs])

  useEffect(() => {
    if (!autoSyncEnabled) return
    const timer = setInterval(() => {
      runAutoSyncNow()
    }, 12000)

    return () => clearInterval(timer)
  }, [autoSyncEnabled, runAutoSyncNow])

  const summary = useMemo(() => {
    const total = userRepairs.length
    const inProgress = userRepairs.filter((repair) => repair.status === 'In Progress').length
    const completed = userRepairs.filter((repair) => repair.status === 'Completed').length
    const critical = userRepairs.filter(
      (repair) => repair.priority === 'High' && repair.status !== 'Completed',
    ).length
    return { total, inProgress, completed, critical }
  }, [userRepairs])

  const recentRepairs = useMemo(() => {
    return [...userRepairs]
      .sort((a, b) => Number(b.id.replace('R-', '')) - Number(a.id.replace('R-', '')))
      .slice(0, 5)
  }, [userRepairs])
  const completionRate = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0
  const openTickets = Math.max(summary.total - summary.completed, 0)
  const nextActionRepair = useMemo(
    () => recentRepairs.find((repair) => repair.status !== 'Completed') ?? recentRepairs[0] ?? null,
    [recentRepairs],
  )

  const filteredRecentRepairs = useMemo(() => {
    const q = ticketQuery.trim().toLowerCase()
    return recentRepairs.filter((repair) => {
      const matchesQuery = q
        ? [repair.id, repair.device, repair.notes, repair.status].some((value) =>
            value.toLowerCase().includes(q),
          )
        : true
      const matchesFilter =
        ticketFilter === 'all'
          ? true
          : ticketFilter === 'completed'
            ? repair.status === 'Completed'
            : repair.status !== 'Completed'
      return matchesQuery && matchesFilter
    })
  }, [recentRepairs, ticketFilter, ticketQuery])

  const selectedTicket = useMemo(
    () => recentRepairs.find((repair) => repair.id === selectedTicketId) ?? null,
    [recentRepairs, selectedTicketId],
  )

  const nearestWorkshop = useMemo(() => {
    if (!workshops.length) return null
    return workshops
      .map((workshop) => ({
        ...workshop,
        distance: haversineKm(userLocation, { lat: workshop.lat, lng: workshop.lng }),
      }))
      .sort((a, b) => a.distance - b.distance)[0]
  }, [userLocation])

  const userEvents = useMemo(
    () => events.filter((event) => event.audience === 'user' || event.audience === 'both'),
    [events],
  )

  const submitNewRequest = () => {
    if (!activeCustomer) {
      setRequestError('Customer profile is still preparing. Try again in a moment.')
      return
    }
    if (!newDevice.trim() || !newIssue.trim()) {
      setRequestError('Device and issue details are required.')
      return
    }

    const nextIndex =
      repairs.reduce((highest, repair) => {
        const parsed = Number(repair.id.replace('R-', ''))
        return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
      }, 0) + 1

    addRepair({
      id: `R-${String(nextIndex).padStart(3, '0')}`,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      device: newDevice.trim(),
      status: 'Pending',
      eta: 'Within 48 hours',
      priority: 'Medium',
      technician: 'Auto-assigned',
      notes: `User request: ${newIssue.trim()}`,
    })

    setNewDevice('')
    setNewIssue('')
    setRequestError('')
    setRequestModalOpen(false)
  }

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-ink md:text-3xl">
              Repair Command Center
            </h2>
            <p className="mt-2 text-sm text-secondary md:text-base">
              AI-powered computer repair management
            </p>
          </div>
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="border border-subtle bg-white"
              onClick={() => setMenuOpen((current) => !current)}
            >
              <Menu size={16} />
              Menu
            </Button>
            {menuOpen ? (
              <div className="absolute right-0 top-12 z-20 w-48 rounded-xl border border-subtle bg-white p-2 shadow-soft">
                <button
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-slate-100"
                  onClick={() => {
                    navigate('/user/profile')
                    setMenuOpen(false)
                  }}
                >
                  Profile
                </button>
                <button
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-slate-100"
                  onClick={() => {
                    navigate('/user/settings')
                    setMenuOpen(false)
                  }}
                >
                  Settings
                </button>
                <button
                  type="button"
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-slate-100"
                  onClick={() => {
                    navigate('/user/help-center')
                    setMenuOpen(false)
                  }}
                >
                  Help Center
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <Card className="mt-5 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">Today snapshot</p>
              <p className="mt-1 text-xs text-secondary">
                {openTickets} open ticket(s) · {completionRate}% completion rate
              </p>
            </div>
            <Badge tone={completionRate >= 60 ? 'success' : 'warning'}>
              {completionRate >= 60 ? 'On Track' : 'Needs Attention'}
            </Badge>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-white">
            <div
              className="h-2 rounded-full bg-blue-600 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          {nextActionRepair ? (
            <button
              type="button"
              className="mt-3 flex w-full items-center justify-between rounded-xl border border-subtle bg-white px-3 py-2 text-left text-xs text-secondary hover:border-blue-200"
              onClick={() => setSelectedTicketId(nextActionRepair.id)}
            >
              <span>
                Next suggested action: review{' '}
                <span className="font-semibold text-ink">{nextActionRepair.id}</span>
              </span>
              <ChevronRight size={14} />
            </button>
          ) : null}
        </Card>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <button
            type="button"
            className="rounded-2xl bg-gradient-to-r from-blue-600 to-teal-500 p-4 text-left text-white shadow-soft transition hover:-translate-y-0.5"
            onClick={() => navigate('/user/voice-assistant')}
          >
            <div className="flex flex-col items-start gap-3">
              <div className="rounded-xl bg-white/20 p-3">
                <Mic size={20} />
              </div>
              <div>
                <p className="text-lg font-semibold md:text-xl">Voice Assistant</p>
                <p className="text-sm text-blue-50">Report issue by voice</p>
              </div>
            </div>
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/user/tickets')}>
            <Card className="p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <Ticket size={20} />
                </div>
                <div>
                  <p className="text-lg font-semibold text-ink md:text-xl">All Tickets</p>
                  <p className="text-sm text-secondary">{summary.total} total</p>
                </div>
              </div>
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/user/stations')}>
            <Card className="p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-lg font-semibold text-ink md:text-xl">Repair Stations</p>
                  <p className="text-sm text-secondary">
                    {nearestWorkshop ? `Nearest ${nearestWorkshop.distance.toFixed(1)} km` : 'Find nearby'}
                  </p>
                </div>
              </div>
            </Card>
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <button type="button" className="text-left" onClick={() => navigate('/user/voice-assistant')}>
            <Card className="flex items-center justify-between bg-slate-50 p-4 transition hover:bg-slate-100">
              <div>
                <p className="text-sm font-semibold text-ink">Start voice report</p>
                <p className="text-xs text-secondary">Fast ticket creation</p>
              </div>
              <Rocket size={18} className="text-primary" />
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/user/tickets')}>
            <Card className="flex items-center justify-between bg-slate-50 p-4 transition hover:bg-slate-100">
              <div>
                <p className="text-sm font-semibold text-ink">Manage tickets</p>
                <p className="text-xs text-secondary">Track status updates</p>
              </div>
              <Ticket size={18} className="text-primary" />
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => navigate('/user/stations')}>
            <Card className="flex items-center justify-between bg-slate-50 p-4 transition hover:bg-slate-100">
              <div>
                <p className="text-sm font-semibold text-ink">Find station</p>
                <p className="text-xs text-secondary">Locate nearby center</p>
              </div>
              <Compass size={18} className="text-primary" />
            </Card>
          </button>
        </div>
        <button
          type="button"
          className="mt-3 block w-full text-left"
          onClick={() => navigate('/user/ai-help')}
        >
          <Card className="flex items-center justify-between border-blue-100 bg-blue-50 p-4 transition hover:bg-blue-100/70">
            <div>
              <p className="text-sm font-semibold text-ink">AI Assistant Help</p>
              <p className="text-xs text-secondary">
                Ask technical questions and get step-by-step troubleshooting help.
              </p>
            </div>
            <ChevronRight size={16} className="text-primary" />
          </Card>
        </button>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <button type="button" className="text-left" onClick={() => setTicketFilter('all')}>
            <Card className="bg-blue-50 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-blue-600 p-3 text-white">
                  <Wrench size={18} />
                </div>
                <div>
                  <p className="text-sm text-secondary">Total Tickets</p>
                  <p className="mt-2 text-3xl font-semibold text-ink md:text-4xl">
                    {summary.total}
                  </p>
                </div>
              </div>
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => setTicketFilter('open')}>
            <Card className="bg-amber-50 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-amber-500 p-3 text-white">
                  <Clock3 size={18} />
                </div>
                <div>
                  <p className="text-sm text-secondary">In Progress</p>
                  <p className="mt-2 text-3xl font-semibold text-ink md:text-4xl">
                    {summary.inProgress}
                  </p>
                </div>
              </div>
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => setTicketFilter('completed')}>
            <Card className="bg-emerald-50 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-emerald-500 p-3 text-white">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-sm text-secondary">Completed</p>
                  <p className="mt-2 text-3xl font-semibold text-ink md:text-4xl">
                    {summary.completed}
                  </p>
                </div>
              </div>
            </Card>
          </button>
          <button type="button" className="text-left" onClick={() => setTicketFilter('open')}>
            <Card className="bg-rose-50 p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex flex-col items-start gap-3">
                <div className="rounded-xl bg-rose-500 p-3 text-white">
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="text-sm text-secondary">Critical Issues</p>
                  <p className="mt-2 text-3xl font-semibold text-ink md:text-4xl">
                    {summary.critical}
                  </p>
                </div>
              </div>
            </Card>
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Recent Tickets</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="border border-subtle bg-white shadow-none"
              onClick={() => setRequestModalOpen(true)}
            >
              View All
            </Button>
            <Badge tone={autoSyncEnabled ? 'success' : 'neutral'}>
              Auto updates {autoSyncEnabled ? 'On' : 'Off'}
            </Badge>
            <Button variant="ghost" size="sm" onClick={runAutoSyncNow}>
              Sync Now
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setRequestModalOpen(true)}>
              New Ticket
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-subtle bg-slate-50 p-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={14} />
                <input
                  className="h-10 w-full rounded-xl border border-subtle bg-white pl-9 pr-3 text-sm outline-none focus:border-primary"
                  placeholder="Search your tickets"
                  value={ticketQuery}
                  onChange={(event) => setTicketQuery(event.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  className={`rounded-full px-3 py-1 ${ticketFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-secondary'}`}
                  onClick={() => setTicketFilter('all')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`rounded-full px-3 py-1 ${ticketFilter === 'open' ? 'bg-slate-900 text-white' : 'bg-white text-secondary'}`}
                  onClick={() => setTicketFilter('open')}
                >
                  Open
                </button>
                <button
                  type="button"
                  className={`rounded-full px-3 py-1 ${ticketFilter === 'completed' ? 'bg-slate-900 text-white' : 'bg-white text-secondary'}`}
                  onClick={() => setTicketFilter('completed')}
                >
                  Completed
                </button>
              </div>
            </div>
          </div>
          {filteredRecentRepairs.length ? (
            filteredRecentRepairs.map((repair) => (
              <button
                key={repair.id}
                type="button"
                className="block w-full text-left"
                onClick={() => setSelectedTicketId(repair.id)}
              >
                <Card className="bg-white transition hover:-translate-y-0.5 hover:shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">{repair.device}</p>
                      <p className="text-xs text-secondary">
                        {repair.id} · {repair.eta}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={repair.status === 'Completed' ? 'success' : 'info'}>{repair.status}</Badge>
                      <Badge tone={repair.priority === 'High' ? 'error' : repair.priority === 'Medium' ? 'warning' : 'neutral'}>
                        {repair.priority}
                      </Badge>
                      <ChevronRight size={14} className="text-secondary" />
                    </div>
                  </div>
                </Card>
              </button>
            ))
          ) : (
            <Card className="bg-white text-sm text-secondary">
              No tickets match your current filter.
            </Card>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-secondary">
          <button
            type="button"
            className="hover:text-primary"
            onClick={() => setAutoSyncEnabled((current) => !current)}
          >
            Toggle automation
          </button>
          <span>
            Last sync: {lastAutoSyncAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-subtle bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-semibold text-ink">Team Updates</h3>
          <Badge tone={unreadCount('user') ? 'warning' : 'neutral'}>
            <Bell size={12} />
            {unreadCount('user')} new
          </Badge>
        </div>
        <div className="mt-3 space-y-2">
          {userEvents.slice(0, 4).map((event) => (
            <div key={event.id} className="rounded-xl border border-subtle bg-slate-50 p-3">
              <p className="text-xs font-semibold text-ink">{event.title}</p>
              <p className="mt-1 text-xs text-slate-600">{event.message}</p>
            </div>
          ))}
          {!userEvents.length ? (
            <p className="rounded-xl border border-dashed border-subtle bg-slate-50 p-3 text-xs text-slate-500">
              No updates yet.
            </p>
          ) : null}
        </div>
        <Button
          variant="ghost"
          className="mt-3 w-full"
          onClick={() => {
            markAllEventsRead('user')
            setActivityOpen(true)
          }}
        >
          Open Activity Center
        </Button>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="ghost" onClick={async () => {
          await signOut()
          navigate('/user/login')
        }}>
          Logout
        </Button>
      </div>

      <Modal
        open={requestModalOpen}
        title="Create ticket"
        description="Submit issue details and ticket will be auto-created."
      >
        <div className="space-y-3">
          <Input
            label="Device"
            placeholder="e.g. HP EliteBook"
            value={newDevice}
            onChange={(event) => setNewDevice(event.target.value)}
          />
          <Input
            label="Issue summary"
            placeholder="e.g. Not powering on"
            value={newIssue}
            onChange={(event) => setNewIssue(event.target.value)}
          />
          {requestError ? <p className="text-xs text-error">{requestError}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={submitNewRequest}>Create</Button>
            <Button variant="ghost" onClick={() => setRequestModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={activityOpen}
        title="Your Activity Center"
        description="Updates from both your actions and admin operations."
      >
        <div className="space-y-3">
          {userEvents.length ? (
            userEvents.slice(0, 12).map((event) => (
              <div key={event.id} className="rounded-xl border border-subtle bg-slate-50 p-3">
                <p className="text-xs font-semibold text-ink">{event.title}</p>
                <p className="mt-1 text-xs text-slate-600">{event.message}</p>
                <p className="mt-1 text-[11px] text-secondary">
                  {new Date(event.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            ))
          ) : (
            <p className="text-xs text-secondary">No recent updates.</p>
          )}
          <Button variant="ghost" className="w-full" onClick={() => setActivityOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(selectedTicket)}
        title={selectedTicket ? `${selectedTicket.device} (${selectedTicket.id})` : 'Ticket details'}
        description="Ticket details and quick controls."
      >
        {selectedTicket ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge tone={selectedTicket.status === 'Completed' ? 'success' : 'info'}>
                {selectedTicket.status}
              </Badge>
              <Badge
                tone={
                  selectedTicket.priority === 'High'
                    ? 'error'
                    : selectedTicket.priority === 'Medium'
                      ? 'warning'
                      : 'neutral'
                }
              >
                {selectedTicket.priority}
              </Badge>
            </div>
            <p className="text-sm text-secondary">{selectedTicket.notes}</p>
            <p className="text-xs text-secondary">ETA: {selectedTicket.eta}</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  navigate('/user/tickets')
                  setSelectedTicketId(null)
                }}
              >
                Open Tickets Page
              </Button>
              <Button variant="ghost" onClick={() => setSelectedTicketId(null)}>
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </ScreenContainer>
  )
}



