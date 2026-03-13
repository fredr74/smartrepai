import { useEffect, useMemo, useState } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Input } from '../components/ui/Input'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/ui/Skeleton'
import { useStore } from '../context/StoreContext'

const mapItems = (
  items: Array<{ id: string; name: string; stock: number; min: number; status: string }>,
) =>
  items.map((item) => ({
    id: item.id,
    name: item.name,
    stock: item.stock,
    min: item.min,
    status: item.status,
  }))

export function InventoryListScreen() {
  const { inventory } = useStore()
  const items = mapItems(inventory)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const allowedFilters = ['All', 'Low', 'Healthy'] as const
  const stockParam = searchParams.get('stock')
  const initialStock =
    allowedFilters.includes(stockParam as (typeof allowedFilters)[number])
      ? (stockParam as (typeof allowedFilters)[number])
      : 'All'
  const [stockFilter, setStockFilter] = useState(initialStock)
  const sortOptions = ['name', 'stock'] as const
  const sortParam = searchParams.get('sort')
  const initialSort = sortOptions.includes(sortParam as (typeof sortOptions)[number])
    ? (sortParam as (typeof sortOptions)[number])
    : 'name'
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]>(initialSort)
  const [isLoading, setIsLoading] = useState(false)
  const summary = useMemo(() => {
    const total = items.length
    const low = items.filter((item) => item.status === 'Low').length
    const healthy = items.filter((item) => item.status === 'Healthy').length
    return { total, low, healthy }
  }, [items])

  useEffect(() => {
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 300)
    return () => clearTimeout(timer)
  }, [query, stockFilter, sortBy])

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (stockFilter !== 'All') next.set('stock', stockFilter)
    if (sortBy !== 'name') next.set('sort', sortBy)
    setSearchParams(next, { replace: true })
  }, [query, stockFilter, sortBy, setSearchParams])

  const filteredItems = useMemo(() => {
    const lower = query.toLowerCase()
    const filtered = items.filter((item) => {
      const matchesQuery =
        item.name.toLowerCase().includes(lower) ||
        item.id.toLowerCase().includes(lower) ||
        item.status.toLowerCase().includes(lower)
      const matchesStock =
        stockFilter === 'All' ||
        (stockFilter === 'Low' && item.status === 'Low') ||
        (stockFilter === 'Healthy' && item.status === 'Healthy')
      return matchesQuery && matchesStock
    })
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'stock') return b.stock - a.stock
      return a.name.localeCompare(b.name)
    })
    return sorted
  }, [query, stockFilter, sortBy])

  const hasItems = filteredItems.length > 0
  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Inventory</h2>
        <Button size="sm" asChild>
          <Link to="/inventory/new">Add Item</Link>
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card className="space-y-1 border-l-4 border-l-blue-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Total items</p>
          <p className="text-2xl font-semibold text-ink">{summary.total}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-amber-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Low stock</p>
          <p className="text-2xl font-semibold text-ink">{summary.low}</p>
        </Card>
        <Card className="space-y-1 border-l-4 border-l-emerald-500">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Healthy stock</p>
          <p className="text-2xl font-semibold text-ink">{summary.healthy}</p>
        </Card>
      </div>
      <div className="mt-4">
        <Input
          placeholder="Search parts or SKU"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
        {['All', 'Low', 'Healthy'].map((tag) => (
          <button key={tag} type="button" onClick={() => setStockFilter(tag)}>
            <span
              className={`rounded-full px-3 py-1 ${
                stockFilter === tag ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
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
        Showing {filteredItems.length} of {items.length} items
      </div>
      <div className="mt-4 space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </>
        ) : hasItems ? (
          filteredItems.map((item) => (
            <Card key={item.id} className="transition hover:-translate-y-0.5 hover:shadow-soft">
              <Link to={`/inventory/${item.id}`} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                  <p className="text-xs text-secondary">Stock: {item.stock}</p>
                </div>
                <Badge tone={item.status === 'Low' ? 'warning' : 'success'}>{item.status}</Badge>
              </Link>
            </Card>
          ))
        ) : (
          <Card className="text-center text-sm text-secondary">
            No inventory items match your search.
          </Card>
        )}
      </div>
    </ScreenContainer>
  )
}
