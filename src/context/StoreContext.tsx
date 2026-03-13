import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { CustomerRecord, InventoryRecord, RepairRecord } from '../services/mockData'
import { mockCustomers, mockInventory, mockRepairs } from '../services/mockData'
import { useAuthContext, type AuthRole } from './AuthContext'

type CollaborationEvent = {
  id: string
  createdAt: string
  title: string
  message: string
  audience: 'admin' | 'user' | 'both'
  repairId?: string
  tone?: 'info' | 'warning' | 'success'
  readBy: Record<AuthRole, boolean>
}

type AutomationState = {
  enabled: boolean
  lastRunAt: string
  lastActionCount: number
  feed: string[]
}

type AutomationRunResult = {
  actions: string[]
  ranAt: string
}

type StoreState = {
  repairs: RepairRecord[]
  customers: CustomerRecord[]
  inventory: InventoryRecord[]
  events: CollaborationEvent[]
  automation: AutomationState
  addRepair: (record: RepairRecord) => void
  addCustomer: (record: CustomerRecord) => void
  addInventory: (record: InventoryRecord) => void
  updateRepair: (id: string, patch: Partial<RepairRecord>) => void
  updateCustomer: (id: string, patch: Partial<CustomerRecord>) => void
  updateInventory: (id: string, patch: Partial<InventoryRecord>) => void
  deleteRepair: (id: string) => void
  deleteCustomer: (id: string) => void
  deleteInventory: (id: string) => void
  markAllEventsRead: (role: AuthRole) => void
  unreadCount: (role: AuthRole) => number
  setAutomationEnabled: (enabled: boolean) => void
  runAutomationCycle: (origin?: 'manual' | 'scheduled') => AutomationRunResult
  ensureCustomerForUser: (email: string) => CustomerRecord | null
}

const StoreContext = createContext<StoreState>({
  repairs: [],
  customers: [],
  inventory: [],
  events: [],
  automation: {
    enabled: true,
    lastRunAt: new Date().toISOString(),
    lastActionCount: 0,
    feed: [],
  },
  addRepair: () => undefined,
  addCustomer: () => undefined,
  addInventory: () => undefined,
  updateRepair: () => undefined,
  updateCustomer: () => undefined,
  updateInventory: () => undefined,
  deleteRepair: () => undefined,
  deleteCustomer: () => undefined,
  deleteInventory: () => undefined,
  markAllEventsRead: () => undefined,
  unreadCount: () => 0,
  setAutomationEnabled: () => undefined,
  runAutomationCycle: () => ({ actions: [], ranAt: new Date().toISOString() }),
  ensureCustomerForUser: () => null,
})

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuthContext()
  const [repairs, setRepairs] = useState<RepairRecord[]>(() => {
    const stored = localStorage.getItem('smartrepair.repairs')
    return stored ? (JSON.parse(stored) as RepairRecord[]) : mockRepairs
  })
  const [customers, setCustomers] = useState<CustomerRecord[]>(() => {
    const stored = localStorage.getItem('smartrepair.customers')
    return stored ? (JSON.parse(stored) as CustomerRecord[]) : mockCustomers
  })
  const [inventory, setInventory] = useState<InventoryRecord[]>(() => {
    const stored = localStorage.getItem('smartrepair.inventory')
    return stored ? (JSON.parse(stored) as InventoryRecord[]) : mockInventory
  })
  const [events, setEvents] = useState<CollaborationEvent[]>(() => {
    const stored = localStorage.getItem('smartrepair.events')
    return stored ? (JSON.parse(stored) as CollaborationEvent[]) : []
  })
  const [automation, setAutomation] = useState<AutomationState>(() => {
    const stored = localStorage.getItem('smartrepair.automation')
    if (stored) return JSON.parse(stored) as AutomationState
    return {
      enabled: true,
      lastRunAt: new Date().toISOString(),
      lastActionCount: 0,
      feed: [],
    }
  })

  const actorLabel =
    user?.role === 'super_admin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Customer'

  const pushEvent = useCallback((event: Omit<CollaborationEvent, 'id' | 'createdAt' | 'readBy'>) => {
    const role = user?.role
    const entry: CollaborationEvent = {
      ...event,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      readBy: {
        super_admin: role === 'super_admin',
        admin: role === 'admin' || role === 'super_admin',
        user: role === 'user' || role === 'super_admin',
      },
    }
    setEvents((current) => [entry, ...current].slice(0, 120))
  }, [user?.role])

  const addRepair = useCallback((record: RepairRecord) => {
    setRepairs((current) => [record, ...current])
    pushEvent({
      title: 'New ticket created',
      message: `${actorLabel} created ${record.id} for ${record.device}.`,
      audience: 'both',
      repairId: record.id,
      tone: 'info',
    })
  }, [actorLabel, pushEvent])

  const addCustomer = useCallback((record: CustomerRecord) => {
    setCustomers((current) => [record, ...current])
    pushEvent({
      title: 'Customer profile created',
      message: `${record.name} is now available in shared records.`,
      audience: 'admin',
      tone: 'success',
    })
  }, [pushEvent])

  const addInventory = useCallback((record: InventoryRecord) => {
    setInventory((current) => [record, ...current])
  }, [])

  const updateRepair = useCallback((id: string, patch: Partial<RepairRecord>) => {
    const currentRepair = repairs.find((item) => item.id === id)
    const previousStatus = currentRepair?.status ?? ''
    const nextStatus = patch.status ?? previousStatus
    const device = currentRepair?.device ?? 'device'
    setRepairs((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        return { ...item, ...patch }
      }),
    )
    if (previousStatus !== nextStatus) {
      pushEvent({
        title: 'Ticket status changed',
        message: `${actorLabel} updated ${id} (${device}) from ${previousStatus} to ${nextStatus}.`,
        audience: 'both',
        repairId: id,
        tone: nextStatus === 'Completed' ? 'success' : 'info',
      })
    }
  }, [actorLabel, pushEvent, repairs])

  const updateCustomer = useCallback((id: string, patch: Partial<CustomerRecord>) => {
    setCustomers((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  }, [])

  const updateInventory = useCallback((id: string, patch: Partial<InventoryRecord>) => {
    const currentItem = inventory.find((item) => item.id === id)
    const name = currentItem?.name ?? 'Item'
    const nextStatus = patch.status ?? currentItem?.status
    setInventory((current) =>
      current.map((item) => {
        if (item.id !== id) return item
        return { ...item, ...patch }
      }),
    )
    if (nextStatus === 'Low') {
      pushEvent({
        title: 'Inventory alert',
        message: `${name} is marked as low stock by ${actorLabel}.`,
        audience: 'admin',
        tone: 'warning',
      })
    }
  }, [actorLabel, inventory, pushEvent])

  const deleteRepair = useCallback((id: string) => {
    setRepairs((current) => current.filter((item) => item.id !== id))
    pushEvent({
      title: 'Ticket removed',
      message: `${actorLabel} removed ${id} from active records.`,
      audience: 'admin',
      repairId: id,
      tone: 'warning',
    })
  }, [actorLabel, pushEvent])

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((current) => current.filter((item) => item.id !== id))
    pushEvent({
      title: 'Customer removed',
      message: `${actorLabel} removed customer ${id}.`,
      audience: 'admin',
      tone: 'warning',
    })
  }, [actorLabel, pushEvent])

  const deleteInventory = useCallback((id: string) => {
    setInventory((current) => current.filter((item) => item.id !== id))
    pushEvent({
      title: 'Inventory item removed',
      message: `${actorLabel} removed inventory item ${id}.`,
      audience: 'admin',
      tone: 'warning',
    })
  }, [actorLabel, pushEvent])

  const markAllEventsRead = useCallback((role: AuthRole) => {
    setEvents((current) =>
      current.map((event) => ({
        ...event,
        readBy: { ...event.readBy, [role]: true },
      })),
    )
  }, [])

  const unreadCount = useCallback((role: AuthRole) => {
    return events.filter((event) => {
      const canSee =
        role === 'super_admin'
          ? event.audience === 'admin' || event.audience === 'user' || event.audience === 'both'
          : event.audience === role || event.audience === 'both'
      return !event.readBy[role] && canSee
    }).length
  }, [events])

  const ensureCustomerForUser = useCallback((email: string) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) return null

    const existing = customers.find((customer) => customer.email.toLowerCase() === normalizedEmail)
    if (existing) return existing

    const nextIndex =
      customers.reduce((highest, customer) => {
        const parsed = Number(customer.id.replace('C-', ''))
        return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
      }, 0) + 1
    const profileName = normalizedEmail.split('@')[0].replace(/[._-]/g, ' ')
    const normalizedName =
      profileName
        .split(' ')
        .filter(Boolean)
        .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
        .join(' ') || 'Customer'

    const created: CustomerRecord = {
      id: `C-${String(nextIndex).padStart(3, '0')}`,
      name: normalizedName,
      email: normalizedEmail,
      phone: '+254 700 000 000',
      address: 'Nakuru, Kenya',
      notes: 'Auto-generated from customer self-registration.',
    }
    addCustomer(created)
    return created
  }, [addCustomer, customers])

  const setAutomationEnabled = useCallback((enabled: boolean) => {
    setAutomation((current) => ({ ...current, enabled }))
  }, [])

  const runAutomationCycle = useCallback((origin: 'manual' | 'scheduled' = 'manual') => {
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
    setAutomation((current) => ({
      ...current,
      lastRunAt: runTime.toISOString(),
      lastActionCount: actions.length,
      feed: [...actions.map((action) => `${timeLabel}: ${action}`), ...current.feed].slice(0, 8),
    }))

    if (origin === 'manual') {
      pushEvent({
        title: 'Automation cycle executed',
        message: `${actorLabel} ran automation with ${actions.length} action(s).`,
        audience: 'admin',
        tone: 'info',
      })
    }

    return { actions, ranAt: runTime.toISOString() }
  }, [actorLabel, inventory, pushEvent, repairs, updateInventory, updateRepair])

  const value = useMemo(
    () => ({
      repairs,
      customers,
      inventory,
      events,
      automation,
      addRepair,
      addCustomer,
      addInventory,
      updateRepair,
      updateCustomer,
      updateInventory,
      deleteRepair,
      deleteCustomer,
      deleteInventory,
      markAllEventsRead,
      unreadCount,
      setAutomationEnabled,
      runAutomationCycle,
      ensureCustomerForUser,
    }),
    [
      addCustomer,
      addInventory,
      addRepair,
      automation,
      customers,
      deleteCustomer,
      deleteInventory,
      deleteRepair,
      ensureCustomerForUser,
      events,
      inventory,
      markAllEventsRead,
      repairs,
      runAutomationCycle,
      setAutomationEnabled,
      unreadCount,
      updateCustomer,
      updateInventory,
      updateRepair,
    ],
  )

  useEffect(() => {
    localStorage.setItem('smartrepair.repairs', JSON.stringify(repairs))
  }, [repairs])

  useEffect(() => {
    localStorage.setItem('smartrepair.customers', JSON.stringify(customers))
  }, [customers])

  useEffect(() => {
    localStorage.setItem('smartrepair.inventory', JSON.stringify(inventory))
  }, [inventory])

  useEffect(() => {
    localStorage.setItem('smartrepair.events', JSON.stringify(events))
  }, [events])

  useEffect(() => {
    localStorage.setItem('smartrepair.automation', JSON.stringify(automation))
  }, [automation])

  useEffect(() => {
    if (!automation.enabled) return
    const timer = setInterval(() => {
      runAutomationCycle('scheduled')
    }, 30000)
    return () => clearInterval(timer)
  }, [automation.enabled, runAutomationCycle])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}
