import { useEffect, useMemo, useState } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Input } from '../components/ui/Input'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/ui/Skeleton'
import { useStore } from '../context/StoreContext'

const mapRepairs = (
  repairs: Array<{
    id: string
    customerName: string
    device: string
    status: string
    eta: string
    priority: string
  }>,
) =>
  repairs.map((repair) => ({
    id: repair.id,
    customer: repair.customerName,
    device: repair.device,
    status: repair.status,
    eta: repair.eta,
    priority: repair.priority,
  }))

const statusFilters = ['All', 'Pending', 'In Progress', 'Parts Ordered', 'Completed'] as const

export function RepairsListScreen() {
  const { repairs: repairRecords } = useStore()
  const repairs = mapRepairs(repairRecords)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const initialStatusParam = searchParams.get('status')
  const initialStatus = statusFilters.includes(initialStatusParam as (typeof statusFilters)[number])
    ? (initialStatusParam as (typeof statusFilters)[number])
    : 'All'
  const [status, setStatus] = useState<(typeof statusFilters)[number]>(initialStatus)
  const sortOptions = ['eta', 'priority', 'status'] as const
  const sortParam = searchParams.get('sort')
  const initialSort = sortOptions.includes(sortParam as (typeof sortOptions)[number])
    ? (sortParam as (typeof sortOptions)[number])
    : 'eta'
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]>(initialSort)
  const [isLoading, setIsLoading] = useState(false)
  const summary = useMemo(() => {
    const total = repairs.length
    const inProgress = repairs.filter((repair) => repair.status === 'In Progress').length
    const highPriority = repairs.filter((repair) => repair.priority === 'High').length
    return { total, inProgress, highPriority }
  }, [repairs])

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [query, status, sortBy])

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (status !== 'All') next.set('status', status)
    if (sortBy !== 'eta') next.set('sort', sortBy)
    setSearchParams(next, { replace: true })
  }, [query, status, sortBy, setSearchParams])

  const filteredRepairs = useMemo(() => {
    const lower = query.toLowerCase()
    const filtered = repairs.filter((repair) => {
      const matchesQuery =
        repair.device.toLowerCase().includes(lower) ||
        repair.customer.toLowerCase().includes(lower) ||
        repair.id.toLowerCase().includes(lower)
      const matchesStatus = status === 'All' || repair.status === status
      return matchesQuery && matchesStatus
    })
    const priorityOrder = { Low: 0, Medium: 1, High: 2 }
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        return priorityOrder[b.priority as keyof typeof priorityOrder] -
          priorityOrder[a.priority as keyof typeof priorityOrder]
      }
      if (sortBy === 'status') {
        return a.status.localeCompare(b.status)
      }
      return a.eta.localeCompare(b.eta)
    })
    return sorted
  }, [query, status, sortBy])

  const hasItems = filteredRepairs.length > 0
  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Repairs</h2>
        <Button size="sm" asChild>
          <Link to="/repairs/new">New Repair</Link>
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card className="space-y-1 border-l-4 border-l-blue-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Total tickets</p>
          <p className="text-2xl font-semibold text-ink">{summary.total}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">In progress</p>
          <p className="text-2xl font-semibold text-ink">{summary.inProgress}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-rose-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">High priority</p>
          <p className="text-2xl font-semibold text-ink">{summary.highPriority}</p>
        </Card>
      </div>
      <div className="mt-4">
        <Input
          placeholder="Search repairs or customers"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
        {statusFilters.map((filter) => (
          <button key={filter} type="button" onClick={() => setStatus(filter)}>
            <Badge tone={status === filter ? 'info' : 'neutral'}>{filter}</Badge>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-secondary">
        {sortOptions.map((option) => (
          <button key={option} type="button" onClick={() => setSortBy(option)}>
            <span
              className={`rounded-full px-3 py-1 ${
                sortBy === option ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Sort: {option === 'eta' ? 'ETA' : option}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 text-xs text-secondary">
        Showing {filteredRepairs.length} of {repairs.length} repairs
      </div>
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : hasItems ? (
          filteredRepairs.map((repair) => (
            <Card key={repair.id} className="transition hover:-translate-y-0.5 hover:shadow-soft">
              <Link to={`/repairs/${repair.id}`} className="block">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{repair.device}</p>
                    <p className="text-xs text-secondary">{repair.customer}</p>
                  </div>
                  <Badge tone="info">{repair.status}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-secondary">
                  <span>ETA: {repair.eta}</span>
                  <span>Priority: {repair.priority}</span>
                </div>
              </Link>
            </Card>
          ))
        ) : (
          <Card className="text-center text-sm text-secondary">
            No repairs match your search. Try clearing filters.
          </Card>
        )}
      </div>
    </ScreenContainer>
  )
}
