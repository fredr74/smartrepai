import { useEffect, useMemo, useState } from 'react'
import { Laptop, Monitor, Search, Tablet, Wrench } from 'lucide-react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../context/StoreContext'

const tabStyles = {
  base: 'rounded-full px-4 py-2 text-sm font-medium transition',
  active: 'bg-white text-ink shadow-soft',
  inactive: 'text-secondary hover:text-primary',
}

type TicketTab = 'all' | 'submitted' | 'inprogress' | 'completed'

export function UserTicketsScreen() {
  const { user } = useAuth()
  const { customers, repairs, ensureCustomerForUser } = useStore()

  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState<TicketTab>('all')

  const customerForUser = useMemo(() => {
    const email = user?.email?.toLowerCase()
    if (!email) return null
    return customers.find((customer) => customer.email.toLowerCase() === email) ?? null
  }, [customers, user?.email])

  useEffect(() => {
    if (!user?.email || customerForUser) return
    ensureCustomerForUser(user.email)
  }, [customerForUser, ensureCustomerForUser, user?.email])

  const activeCustomer = customerForUser
  const userRepairs = useMemo(() => {
    if (!activeCustomer) return []
    return repairs.filter(
      (repair) =>
        repair.customerId === activeCustomer.id || repair.customerName === activeCustomer.name,
    )
  }, [activeCustomer, repairs])

  const filteredRepairs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return userRepairs.filter((repair) => {
      const matchesSearch = term
        ? [repair.id, repair.device, repair.notes, repair.status, repair.priority]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(term))
        : true

      const matchesTab = (() => {
        if (activeTab === 'all') return true
        if (activeTab === 'submitted') return repair.status === 'Pending'
        if (activeTab === 'inprogress')
          return repair.status === 'In Progress' || repair.status === 'Parts Ordered'
        return repair.status === 'Completed'
      })()

      return matchesSearch && matchesTab
    })
  }, [activeTab, searchTerm, userRepairs])

  const getTicketType = (device: string) => {
    const normalized = device.toLowerCase()
    if (normalized.includes('laptop')) return { label: 'Laptop Repair', icon: Laptop }
    if (normalized.includes('tablet')) return { label: 'Tablet Repair', icon: Tablet }
    if (normalized.includes('desktop') || normalized.includes('pc') || normalized.includes('computer'))
      return { label: 'Desktop Repair', icon: Monitor }
    return { label: 'Device Repair', icon: Wrench }
  }

  const getPriorityTone = (priority: string) => {
    if (priority === 'High') return 'error'
    if (priority === 'Medium') return 'warning'
    return 'neutral'
  }

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <div>
          <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Repair Tickets</h2>
          <p className="mt-2 text-base text-secondary md:text-lg">
            Manage and track all repair requests
          </p>
        </div>

        <Card className="mt-8 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                className="h-11 w-full rounded-xl border border-subtle pl-11 pr-4 text-sm"
                placeholder="Search tickets..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 p-2">
              <button
                type="button"
                className={`${tabStyles.base} ${activeTab === 'all' ? tabStyles.active : tabStyles.inactive}`}
                onClick={() => setActiveTab('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`${tabStyles.base} ${activeTab === 'submitted' ? tabStyles.active : tabStyles.inactive}`}
                onClick={() => setActiveTab('submitted')}
              >
                Submitted
              </button>
              <button
                type="button"
                className={`${tabStyles.base} ${activeTab === 'inprogress' ? tabStyles.active : tabStyles.inactive}`}
                onClick={() => setActiveTab('inprogress')}
              >
                In Progress
              </button>
              <button
                type="button"
                className={`${tabStyles.base} ${activeTab === 'completed' ? tabStyles.active : tabStyles.inactive}`}
                onClick={() => setActiveTab('completed')}
              >
                Completed
              </button>
            </div>
          </div>
        </Card>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRepairs.length ? (
            filteredRepairs.map((repair) => {
              const ticketType = getTicketType(repair.device)
              const Icon = ticketType.icon
              return (
                <Card key={repair.id} className="flex h-full flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col items-start gap-3">
                      <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                        <Icon size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-ink">{ticketType.label}</p>
                        <p className="text-xs text-secondary">{repair.id}</p>
                      </div>
                    </div>
                    <Badge tone={getPriorityTone(repair.priority)}>
                      {repair.priority === 'High'
                        ? 'High'
                        : repair.priority === 'Medium'
                          ? 'Medium'
                          : 'Low'}
                    </Badge>
                  </div>
                  <p className="text-sm text-secondary">{repair.notes}</p>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-700">
                    <p className="font-semibold uppercase tracking-wide text-blue-700">AI Diagnosis</p>
                    <p className="mt-1 text-sm text-blue-700">
                      {repair.status === 'Completed'
                        ? 'Issue resolved. Device tested and verified.'
                        : repair.status === 'In Progress'
                          ? 'Diagnostics in progress. Initial checks underway.'
                          : 'Initial diagnosis queued. Please keep device powered off.'}
                    </p>
                  </div>
                </Card>
              )
            })
          ) : (
            <Card className="bg-white text-sm text-secondary">
              No tickets match your search. Try adjusting filters.
            </Card>
          )}
        </div>
      </section>
    </ScreenContainer>
  )
}
