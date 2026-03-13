import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { Timeline, type TimelineItem } from '../components/ui/Timeline'
import { Modal } from '../components/ui/Modal'
import { useState } from 'react'

export function RepairDetailsScreen() {
  const { id } = useParams()
  const repairId = id ?? 'R-001'
  const navigate = useNavigate()
  const { repairs, updateRepair, deleteRepair } = useStore()
  const repair = repairs.find((item) => item.id === repairId) ?? repairs[0]
  const [deleteOpen, setDeleteOpen] = useState(false)

  const statusOrder = ['Pending', 'In Progress', 'Parts Ordered', 'Completed'] as const
  const statusRank = statusOrder.indexOf(repair.status)
  const timelineItems: TimelineItem[] = [
    {
      time: '08:30 AM',
      label: 'Intake complete',
      status: statusRank >= 0 ? 'done' : 'pending',
    },
    {
      time: '09:10 AM',
      label: 'Diagnostics finished',
      status: statusRank >= 1 ? 'done' : statusRank === 0 ? 'active' : 'pending',
    },
    {
      time: '11:20 AM',
      label: 'Parts ordered',
      status: statusRank >= 2 ? 'done' : statusRank === 1 ? 'active' : 'pending',
    },
    {
      time: '02:40 PM',
      label: 'Repair in progress',
      status: statusRank >= 3 ? 'done' : statusRank === 2 ? 'active' : 'pending',
    },
  ]
  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Repair Details</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" asChild>
            <Link to={`/repairs/${repairId}/edit`}>Edit</Link>
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </div>
      <Card className="mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold text-ink">{repair.device}</p>
          <Badge tone="info">{repair.status}</Badge>
        </div>
        <div className="flex items-center justify-between text-xs text-secondary">
          <span>Ticket: {repairId}</span>
          <span>Priority: {repair.priority}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs text-secondary">
          <div>
            <p className="font-semibold text-ink">Customer</p>
            <Link to={`/customers/${repair.customerId}`} className="text-primary">
              {repair.customerName}
            </Link>
            <p>+254 700 000 000</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Assigned</p>
            <p>{repair.technician}</p>
            <p>Bench 2</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Call customer</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Send update</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Tag urgent</span>
        </div>
      </Card>
      <Card className="mt-4 space-y-3">
        <p className="text-sm font-semibold text-ink">Device Photos</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="relative h-20 rounded-xl bg-slate-100">
            <span className="absolute bottom-2 left-2 rounded bg-white/80 px-2 py-0.5 text-[10px] text-slate-600">
              Front
            </span>
          </div>
          <div className="relative h-20 rounded-xl bg-slate-100">
            <span className="absolute bottom-2 left-2 rounded bg-white/80 px-2 py-0.5 text-[10px] text-slate-600">
              Back
            </span>
          </div>
          <div className="relative h-20 rounded-xl bg-slate-100">
            <span className="absolute bottom-2 left-2 rounded bg-white/80 px-2 py-0.5 text-[10px] text-slate-600">
              Damage
            </span>
          </div>
        </div>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Timeline</p>
        <Timeline items={timelineItems} />
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Update Status</p>
        <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
          {statusOrder.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateRepair(repair.id, { status })}
            >
              <Badge tone={repair.status === status ? 'info' : 'neutral'}>{status}</Badge>
            </button>
          ))}
        </div>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Notes</p>
        <p className="text-xs text-secondary">{repair.notes}</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">AI Estimate</p>
        <p className="text-xs text-secondary">Completion time: 3-5 business days</p>
        <p className="text-xs text-secondary">Predicted handoff: {repair.eta}</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Cost Summary</p>
        <div className="flex items-center justify-between text-xs text-secondary">
          <span>Parts</span>
          <span>KES 8,000</span>
        </div>
        <div className="flex items-center justify-between text-xs text-secondary">
          <span>Labor</span>
          <span>KES 4,000</span>
        </div>
        <div className="flex items-center justify-between text-sm font-semibold text-ink">
          <span>Total</span>
          <span>KES 12,000</span>
        </div>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button>Message Customer</Button>
        <Button variant="secondary">Generate Invoice</Button>
      </div>
      <Modal
        open={deleteOpen}
        title="Delete repair"
        description="This will remove the repair from the system."
      >
        <div className="flex gap-3">
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              deleteRepair(repair.id)
              setDeleteOpen(false)
              navigate('/repairs')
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
