import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useStore } from '../context/StoreContext'

export function CustomerDetailsScreen() {
  const { id } = useParams()
  const customerId = id ?? 'C-001'
  const navigate = useNavigate()
  const { customers, repairs, deleteCustomer } = useStore()
  const customer = customers.find((item) => item.id === customerId) ?? customers[0]
  const customerRepairs = repairs.filter((repair) => repair.customerId === customer.id)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <ScreenContainer>
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Customer Profile</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" asChild>
            <Link to={`/customers/${customerId}/edit`}>Edit</Link>
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </div>
      <Card className="mt-4 space-y-2">
        <p className="text-lg font-semibold text-ink">{customer.name}</p>
        <p className="text-xs text-secondary">{customer.phone}</p>
        <p className="text-xs text-secondary">{customer.email}</p>
        <p className="text-xs text-secondary">{customer.address}</p>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Quick actions</p>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Call customer</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Send SMS</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Email update</span>
        </div>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Communication</p>
        <div className="flex gap-2 text-xs text-secondary">
          <span className="rounded-full bg-slate-100 px-3 py-1">SMS preferred</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">VIP</span>
        </div>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Repair History</p>
        <ul className="space-y-2 text-xs text-secondary">
          {customerRepairs.length > 0 ? (
            customerRepairs.map((repair) => (
              <li key={repair.id}>
                <Link to={`/repairs/${repair.id}`} className="text-primary">
                  {repair.device}
                </Link>{' '}
                - {repair.status} - {repair.id}
              </li>
            ))
          ) : (
            <li>No repairs yet.</li>
          )}
        </ul>
      </Card>
      <Card className="mt-4 space-y-2">
        <p className="text-sm font-semibold text-ink">Notes</p>
        <p className="text-xs text-secondary">{customer.notes}</p>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button asChild>
          <Link to="/repairs/new">New Repair</Link>
        </Button>
        <Button variant="ghost">Message</Button>
      </div>
      <Modal
        open={deleteOpen}
        title="Delete customer"
        description="This will remove the customer and their profile details."
      >
        <div className="flex gap-3">
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              deleteCustomer(customer.id)
              setDeleteOpen(false)
              navigate('/customers')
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
