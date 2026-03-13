export type RepairStatus = 'pending' | 'in_progress' | 'parts_ordered' | 'completed'

export type Repair = {
  id: string
  customerName: string
  deviceType: string
  status: RepairStatus
  priority: 'low' | 'medium' | 'high'
  estimatedCompletion: string
}

export type Customer = {
  id: string
  name: string
  phone: string
  email?: string
  totalRepairs: number
  lastVisit: string
}

export type InventoryItem = {
  id: string
  name: string
  category: string
  currentStock: number
  minimumStock: number
  unitCost: number
  sellingPrice: number
}
