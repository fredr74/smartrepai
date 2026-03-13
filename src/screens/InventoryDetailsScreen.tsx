import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useStore } from '../context/StoreContext'

export function InventoryDetailsScreen() {
  const { id } = useParams()
  const itemId = id ?? 'I-001'
  const navigate = useNavigate()
  const { inventory, deleteInventory } = useStore()
  const item = inventory.find((entry) => entry.id === itemId) ?? inventory[0]
  const [deleteOpen, setDeleteOpen] = useState(false)
  const stockRatio = useMemo(() => {
    const min = Math.max(item.min || 0, 1)
    return Math.min(100, Math.round((item.stock / min) * 100))
  }, [item.min, item.stock])

  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Inventory Item</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" asChild>
            <Link to={`/inventory/${itemId}/edit`}>Edit</Link>
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </div>
      <Card className="mt-4 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-ink">{item.name}</p>
          <Badge tone={item.status === 'Low' ? 'warning' : 'success'}>{item.status}</Badge>
        </div>
        <p className="text-xs text-secondary">Current stock: {item.stock}</p>
        <p className="text-xs text-secondary">Minimum stock: {item.min}</p>
        <p className="text-xs text-secondary">SKU: {item.sku}</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Stock level</p>
        <div className="h-2 w-full rounded-full bg-slate-100">
          <div
            className={`h-2 rounded-full ${item.status === 'Low' ? 'bg-amber-400' : 'bg-emerald-500'}`}
            style={{ width: `${stockRatio}%` }}
          />
        </div>
        <p className="text-xs text-secondary">{stockRatio}% of minimum target</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Demand Forecast</p>
        <p className="text-xs text-secondary">Next 7 days: 12 units expected</p>
        <p className="text-xs text-secondary">Recommended order: 10 units</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Supplier</p>
        <p className="text-xs text-secondary">{item.supplier} - +254 711 000 000</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Usage History</p>
        <ul className="space-y-2 text-xs text-secondary">
          <li>Feb 4 - -2 units - R-001</li>
          <li>Feb 2 - -1 unit - R-018</li>
          <li>Jan 30 - +10 units - Supplier restock</li>
        </ul>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button>Reorder</Button>
        <Button variant="ghost">Adjust Stock</Button>
      </div>
      <Modal
        open={deleteOpen}
        title="Delete inventory item"
        description="This will remove the item from stock tracking."
      >
        <div className="flex gap-3">
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              deleteInventory(item.id)
              setDeleteOpen(false)
              navigate('/inventory')
            }}
          >
            Delete
          </Button>
          <Button variant="ghost" className="flex-1" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </ScreenContainer>
  )
}
