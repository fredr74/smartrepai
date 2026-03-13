import { useMemo } from 'react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../context/StoreContext'

export function UserProfileScreen() {
  const { user } = useAuth()
  const { customers, repairs } = useStore()

  const customer = useMemo(() => {
    const email = user?.email?.toLowerCase()
    if (!email) return null
    return customers.find((item) => item.email.toLowerCase() === email) ?? null
  }, [customers, user?.email])

  const ticketCount = useMemo(() => {
    if (!customer) return 0
    return repairs.filter(
      (repair) => repair.customerId === customer.id || repair.customerName === customer.name,
    ).length
  }, [customer, repairs])

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Profile</h2>
        <p className="mt-2 text-base text-secondary md:text-lg">Manage your account details.</p>

        <Card className="mt-6 space-y-3">
          <p className="text-sm font-semibold text-ink">{customer?.name ?? 'Customer'}</p>
          <p className="text-sm text-secondary">{user?.email ?? 'No email available'}</p>
          <div className="flex items-center gap-2">
            <Badge tone="info">Tickets: {ticketCount}</Badge>
            <Badge tone="neutral">Role: User</Badge>
          </div>
        </Card>
      </section>
    </ScreenContainer>
  )
}
