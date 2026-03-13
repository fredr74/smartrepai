import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  CircleGauge,
  Clock3,
  PackageSearch,
  Sparkles,
  TriangleAlert,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../context/StoreContext'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'

export function DashboardScreen() {
  const { user, admins, addAdmin, removeAdmin } = useAuth()
  const { repairs, inventory, updateRepair, updateInventory, events, unreadCount, markAllEventsRead } = useStore()
  const [automationEnabled, setAutomationEnabled] = useState(true)
  const [lastRunAt, setLastRunAt] = useState<Date>(new Date())
  const [lastActionCount, setLastActionCount] = useState(0)
  const [automationFeed, setAutomationFeed] = useState<string[]>([])
  const [activityOpen, setActivityOpen] = useState(false)
  const [newAdminName, setNewAdminName] = useState('')
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [adminActionError, setAdminActionError] = useState('')
  const isSuperAdmin = user?.role === 'super_admin'
  const viewerRole = isSuperAdmin ? 'super_admin' : 'admin'

  const summary = useMemo(() => {
    const activeRepairs = repairs.filter((repair) => repair.status !== 'Completed').length
    const inProgress = repairs.filter((repair) => repair.status === 'In Progress').length
    const partsOrdered = repairs.filter((repair) => repair.status === 'Parts Ordered').length
    const completedToday = repairs.filter((repair) => repair.status === 'Completed').length
    const highPriority = repairs.filter((repair) => repair.priority === 'High').length
    const lowStock = inventory.filter((item) => item.stock <= item.min).length
    const estimatedRevenue = repairs.filter((repair) => repair.status === 'Completed').length * 12000

    return {
      activeRepairs,
      inProgress,
      partsOrdered,
      completedToday,
      highPriority,
      lowStock,
      estimatedRevenue,
    }
  }, [inventory, repairs])

  const insights = useMemo(() => {
    const results: string[] = []
    if (summary.lowStock > 0) {
      results.push(`${summary.lowStock} stock item(s) need restock action.`)
    }
    if (summary.highPriority > 0) {
      results.push(`${summary.highPriority} high-priority repair(s) need close monitoring.`)
    }
    if (summary.partsOrdered > 0) {
      results.push(`${summary.partsOrdered} ticket(s) waiting on spare parts delivery.`)
    }
    if (!results.length) {
      results.push('Operations are stable with no urgent blockers detected.')
    }
    return results
  }, [summary.highPriority, summary.lowStock, summary.partsOrdered])

  const adminEvents = useMemo(() => {
    if (isSuperAdmin) return events
    return events.filter((event) => event.audience === 'admin' || event.audience === 'both')
  }, [events, isSuperAdmin])

  const runAutomation = useCallback(() => {
    const actions: string[] = []

    const nextPending = repairs.find((repair) => repair.status === 'Pending')
    if (nextPending) {
      updateRepair(nextPending.id, {
        status: 'In Progress',
        technician: nextPending.technician || 'Auto Queue',
        notes: `${nextPending.notes} | Auto: moved to active queue.`,
      })
      actions.push(`Ticket ${nextPending.id} moved from Pending to In Progress.`)
    }

    repairs
      .filter((repair) => repair.status === 'Parts Ordered' && repair.priority === 'Low')
      .slice(0, 1)
      .forEach((repair) => {
        updateRepair(repair.id, {
          priority: 'Medium',
          notes: `${repair.notes} | Auto: priority raised while waiting for parts.`,
        })
        actions.push(`Priority raised for ${repair.id} while parts are pending.`)
      })

    inventory.forEach((item) => {
      const nextStatus = item.stock <= item.min ? 'Low' : 'Healthy'
      if (item.status !== nextStatus) {
        updateInventory(item.id, { status: nextStatus })
        actions.push(`${item.name} status updated to ${nextStatus}.`)
      }
    })

    if (!actions.length) {
      actions.push('Automation run completed with no changes required.')
    }

    const runTime = new Date()
    const timeLabel = runTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setLastRunAt(runTime)
    setLastActionCount(actions.length)
    setAutomationFeed((current) =>
      [...actions.map((action) => `${timeLabel}: ${action}`), ...current].slice(0, 8),
    )
  }, [inventory, repairs, updateInventory, updateRepair])

  useEffect(() => {
    if (!automationEnabled) return
    const timer = setInterval(() => runAutomation(), 30000)
    return () => clearInterval(timer)
  }, [automationEnabled, runAutomation])

  const handleAddAdmin = async () => {
    setAdminActionError('')
    const result = await addAdmin({ name: newAdminName, email: newAdminEmail })
    if (result.error) {
      setAdminActionError(result.error)
      return
    }
    setNewAdminName('')
    setNewAdminEmail('')
  }

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-900 to-blue-700 p-6 text-white shadow-soft md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-blue-100">
              {isSuperAdmin ? 'Super Admin Command Center' : 'Admin Command Center'}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold md:text-3xl">
              Welcome back, {user?.email ?? (isSuperAdmin ? 'Super Admin' : 'Admin')}
            </h2>
            <p className="mt-2 text-sm text-blue-100">
              {summary.completedToday} completed tickets · Estimated revenue KES{' '}
              {summary.estimatedRevenue.toLocaleString()}
            </p>
          </div>
          <Badge tone={automationEnabled ? 'success' : 'neutral'} className="bg-white/15 text-white">
            {automationEnabled ? 'Automation Active' : 'Automation Paused'}
          </Badge>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Card className="border-0 bg-white/10 p-4 text-white shadow-none">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-100">Active Repairs</p>
                <p className="mt-2 text-3xl font-semibold">{summary.activeRepairs}</p>
              </div>
              <Activity size={18} className="text-blue-100" />
            </div>
            <p className="mt-2 text-xs text-blue-100">{summary.inProgress} currently in progress</p>
          </Card>
          <Card className="border-0 bg-white/10 p-4 text-white shadow-none">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-100">Low Stock</p>
                <p className="mt-2 text-3xl font-semibold">{summary.lowStock}</p>
              </div>
              <PackageSearch size={18} className="text-blue-100" />
            </div>
            <p className="mt-2 text-xs text-blue-100">Items below minimum threshold</p>
          </Card>
          <Card className="border-0 bg-white/10 p-4 text-white shadow-none">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-100">Parts Ordered</p>
                <p className="mt-2 text-3xl font-semibold">{summary.partsOrdered}</p>
              </div>
              <Clock3 size={18} className="text-blue-100" />
            </div>
            <p className="mt-2 text-xs text-blue-100">Awaiting supplier confirmation</p>
          </Card>
          <Card className="border-0 bg-white/10 p-4 text-white shadow-none">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-100">High Priority</p>
                <p className="mt-2 text-3xl font-semibold">{summary.highPriority}</p>
              </div>
              <TriangleAlert size={18} className="text-blue-100" />
            </div>
            <p className="mt-2 text-xs text-blue-100">Tickets requiring fast response</p>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.5fr,1fr]">
        <Card className="space-y-4 p-5 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-semibold text-ink">Automation Hub</h3>
              <p className="text-xs text-secondary">
                Last run {lastRunAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                · {lastActionCount} action(s)
              </p>
            </div>
            <Button
              variant={automationEnabled ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setAutomationEnabled((current) => !current)}
            >
              <Bot size={14} />
              {automationEnabled ? 'Auto On' : 'Auto Off'}
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-subtle bg-slate-50 p-3 text-xs text-secondary">
              <PackageSearch className="mb-2 text-primary" size={16} />
              Inventory normalization
            </div>
            <div className="rounded-2xl border border-subtle bg-slate-50 p-3 text-xs text-secondary">
              <Clock3 className="mb-2 text-primary" size={16} />
              Queue progression
            </div>
            <div className="rounded-2xl border border-subtle bg-slate-50 p-3 text-xs text-secondary">
              <Sparkles className="mb-2 text-primary" size={16} />
              Priority balancing
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button variant="secondary" onClick={runAutomation}>
              <Zap size={15} />
              Run Automation
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/reports">
                View Reports
                <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
        </Card>

        <Card className="space-y-3 p-5 md:p-6">
          <div className="flex items-center gap-2">
            <CircleGauge size={16} className="text-primary" />
            <p className="text-sm font-semibold text-ink">Live AI Insights</p>
          </div>
          {insights.map((insight) => (
            <div key={insight} className="rounded-xl border border-subtle bg-slate-50 p-3 text-xs text-slate-600">
              {insight}
            </div>
          ))}
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr,1fr]">
        <Card className="space-y-3 p-5 md:p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Automation Feed</p>
            <button
              type="button"
              className="text-xs text-secondary hover:text-primary"
              onClick={() => {
                markAllEventsRead(viewerRole)
                setActivityOpen(true)
              }}
            >
              View Activity
            </button>
          </div>
          {automationFeed.length ? (
            automationFeed.map((entry) => (
              <div key={entry} className="rounded-xl border border-subtle bg-slate-50 p-3 text-xs text-slate-600">
                {entry}
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-subtle bg-slate-50 p-3 text-xs text-slate-500">
              No automation activity yet. Run automation to begin tracking.
            </p>
          )}
        </Card>

        <Card className="space-y-3 p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-semibold text-ink">Shared Activity</h3>
            <Badge tone={unreadCount(viewerRole) ? 'warning' : 'neutral'}>
              <Bell size={12} />
              {unreadCount(viewerRole)} new
            </Badge>
          </div>
          <div className="space-y-2">
            {adminEvents.slice(0, 4).map((event) => (
              <div key={event.id} className="rounded-xl border border-subtle bg-slate-50 p-3">
                <p className="text-xs font-semibold text-ink">{event.title}</p>
                <p className="mt-1 text-xs text-slate-600">{event.message}</p>
              </div>
            ))}
            {!adminEvents.length ? (
              <p className="rounded-xl border border-dashed border-subtle bg-slate-50 p-3 text-xs text-slate-500">
                No shared activity yet.
              </p>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Button asChild>
              <Link to="/repairs/new">New Repair</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link to="/customers/new">Add Customer</Link>
            </Button>
          </div>
        </Card>
      </section>

      {isSuperAdmin ? (
        <section className="grid gap-4 lg:grid-cols-[1.1fr,1fr]">
          <Card className="space-y-4 p-5 md:p-6">
            <div>
              <h3 className="font-heading text-lg font-semibold text-ink">Admin Access Control</h3>
              <p className="text-xs text-secondary">Add or remove admins from your workspace.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Admin name"
                placeholder="Jane Doe"
                value={newAdminName}
                onChange={(event) => setNewAdminName(event.target.value)}
              />
              <Input
                label="Admin email"
                type="email"
                placeholder="admin@smartrepair.com"
                value={newAdminEmail}
                onChange={(event) => setNewAdminEmail(event.target.value)}
              />
            </div>
            {adminActionError ? <p className="text-xs text-error">{adminActionError}</p> : null}
            <Button onClick={handleAddAdmin}>Add Admin</Button>
          </Card>

          <Card className="space-y-3 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-ink">Managed Admins</h3>
              <Badge tone="info">{admins.length} accounts</Badge>
            </div>
            {admins.length ? (
              admins.map((admin) => (
                <div key={admin.id} className="rounded-xl border border-subtle bg-slate-50 p-3">
                  <p className="text-sm font-semibold text-ink">{admin.name}</p>
                  <p className="text-xs text-slate-600">{admin.email}</p>
                  <p className="mt-1 text-[11px] text-secondary">
                    Added {new Date(admin.createdAt).toLocaleDateString()}
                  </p>
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      setAdminActionError('')
                      const result = await removeAdmin(admin.id)
                      if (result.error) setAdminActionError(result.error)
                    }}
                  >
                    Remove Admin
                  </Button>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-subtle bg-slate-50 p-3 text-xs text-slate-500">
                No admin accounts yet.
              </p>
            )}
          </Card>
        </section>
      ) : null}

      <Modal
        open={activityOpen}
        title={isSuperAdmin ? 'Super Admin Activity Center' : 'Admin Activity Center'}
        description={
          isSuperAdmin ? 'Live updates across all admin and user workflows.' : 'Live updates from user and admin workflows.'
        }
      >
        <div className="space-y-3">
          {adminEvents.length ? (
            adminEvents.slice(0, 12).map((event) => (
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
            <p className="text-xs text-secondary">No recent activity.</p>
          )}
          <Button variant="ghost" className="w-full" onClick={() => setActivityOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </ScreenContainer>
  )
}



