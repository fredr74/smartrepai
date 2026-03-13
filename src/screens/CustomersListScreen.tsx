import { useEffect, useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Input } from '../components/ui/Input'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/ui/Skeleton'
import { useStore } from '../context/StoreContext'

const mapCustomers = (
  customers: Array<{ id: string; name: string }>,
) =>
  customers.map((customer, index) => ({
    id: customer.id,
    name: customer.name,
    repairs: 1 + index,
    lastVisit: index === 0 ? 'Jan 28' : index === 1 ? 'Jan 30' : 'Feb 01',
  }))

export function CustomersListScreen() {
  const { customers: customerRecords } = useStore()
  const customers = mapCustomers(customerRecords)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const allowedSegments = ['All', 'VIP', 'Recent'] as const
  const segmentParam = searchParams.get('segment')
  const initialSegment = allowedSegments.includes(segmentParam as (typeof allowedSegments)[number])
    ? (segmentParam as (typeof allowedSegments)[number])
    : 'All'
  const [segment, setSegment] = useState(initialSegment)
  const sortOptions = ['name', 'repairs'] as const
  const sortParam = searchParams.get('sort')
  const initialSort = sortOptions.includes(sortParam as (typeof sortOptions)[number])
    ? (sortParam as (typeof sortOptions)[number])
    : 'name'
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]>(initialSort)
  const [isLoading, setIsLoading] = useState(false)
  const summary = useMemo(() => {
    const total = customers.length
    const vip = total > 0 ? 1 : 0
    const recent = Math.min(2, total)
    return { total, vip, recent }
  }, [customers])

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [query, segment, sortBy])

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (segment !== 'All') next.set('segment', segment)
    if (sortBy !== 'name') next.set('sort', sortBy)
    setSearchParams(next, { replace: true })
  }, [query, segment, sortBy, setSearchParams])

  const filteredCustomers = useMemo(() => {
    const lower = query.toLowerCase()
    const filtered = customers.filter((customer, index) => {
      const matchesQuery =
        customer.name.toLowerCase().includes(lower) ||
        customer.id.toLowerCase().includes(lower)
      const matchesSegment =
        segment === 'All' ||
        (segment === 'VIP' && index === 0) ||
        (segment === 'Recent' && index <= 1)
      return matchesQuery && matchesSegment
    })
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'repairs') return b.repairs - a.repairs
      return a.name.localeCompare(b.name)
    })
    return sorted
  }, [query, segment, sortBy])

  const hasItems = filteredCustomers.length > 0
  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Customers</h2>
        <Button size="sm" variant="secondary" asChild>
          <Link to="/customers/new">Add Customer</Link>
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card className="space-y-1 border-l-4 border-l-blue-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Total customers</p>
          <p className="text-2xl font-semibold text-ink">{summary.total}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">VIP profiles</p>
          <p className="text-2xl font-semibold text-ink">{summary.vip}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Recent visits</p>
          <p className="text-2xl font-semibold text-ink">{summary.recent}</p>
        </Card>
      </div>
      <div className="mt-4">
        <Input
          placeholder="Search customers"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
        {['All', 'VIP', 'Recent'].map((tag) => (
          <button key={tag} type="button" onClick={() => setSegment(tag)}>
            <span
              className={`rounded-full px-3 py-1 ${
                segment === tag ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {tag}
            </span>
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
              Sort: {option}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 text-xs text-secondary">
        Showing {filteredCustomers.length} of {customers.length} customers
      </div>
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </>
        ) : hasItems ? (
          filteredCustomers.map((customer) => (
            <Card key={customer.id} className="transition hover:-translate-y-0.5 hover:shadow-soft">
              <Link to={`/customers/${customer.id}`} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {getInitials(customer.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">{customer.name}</p>
                    <p className="text-xs text-secondary">Repairs: {customer.repairs}</p>
                  </div>
                </div>
                <p className="text-xs text-secondary">Last visit {customer.lastVisit}</p>
              </Link>
            </Card>
          ))
        ) : (
          <Card className="text-center text-sm text-secondary">
            No customers match your search.
          </Card>
        )}
      </div>
    </ScreenContainer>
  )
}
