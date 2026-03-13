export type RepairRecord = {
  id: string
  customerId: string
  customerName: string
  device: string
  status: 'Pending' | 'In Progress' | 'Parts Ordered' | 'Completed'
  eta: string
  priority: 'Low' | 'Medium' | 'High'
  technician: string
  notes: string
}

export type CustomerRecord = {
  id: string
  name: string
  phone: string
  email: string
  address: string
  notes: string
}

export type InventoryRecord = {
  id: string
  name: string
  category: string
  sku: string
  stock: number
  min: number
  status: 'Low' | 'Healthy'
  supplier: string
}

export const mockRepairs: RepairRecord[] = [
  {
    id: 'R-001',
    customerId: 'C-001',
    customerName: 'Grace W.',
    device: 'iPhone 12',
    status: 'Parts Ordered',
    eta: 'Fri 3:00 PM',
    priority: 'High',
    technician: 'Leah M.',
    notes: 'Customer requested same-day update.',
  },
  {
    id: 'R-002',
    customerId: 'C-002',
    customerName: 'David N.',
    device: 'Dell XPS 13',
    status: 'In Progress',
    eta: 'Thu 11:00 AM',
    priority: 'Medium',
    technician: 'Martin O.',
    notes: 'Battery diagnostics running.',
  },
  {
    id: 'R-003',
    customerId: 'C-003',
    customerName: 'Nia K.',
    device: 'MacBook Pro',
    status: 'Pending',
    eta: 'Mon 9:00 AM',
    priority: 'Low',
    technician: 'Leah M.',
    notes: 'Waiting on approval.',
  },
]

export const mockCustomers: CustomerRecord[] = [
  {
    id: 'C-001',
    name: 'Grace W.',
    phone: '+254 700 000 000',
    email: 'grace@email.com',
    address: 'Kanu Street, Nakuru',
    notes: 'Prefers SMS updates.',
  },
  {
    id: 'C-002',
    name: 'David N.',
    phone: '+254 701 000 000',
    email: 'david@email.com',
    address: 'Milimani, Nakuru',
    notes: 'Call before ordering parts.',
  },
  {
    id: 'C-003',
    name: 'Nia K.',
    phone: '+254 702 000 000',
    email: 'nia@email.com',
    address: 'CBD, Nakuru',
    notes: 'VIP client.',
  },
]

export const mockInventory: InventoryRecord[] = [
  {
    id: 'I-001',
    name: 'iPhone 12 Screen',
    category: 'Screens',
    sku: 'SCR-IPH12',
    stock: 2,
    min: 10,
    status: 'Low',
    supplier: 'MobileParts Nairobi',
  },
  {
    id: 'I-002',
    name: 'Laptop Battery',
    category: 'Power',
    sku: 'BAT-LAP01',
    stock: 8,
    min: 6,
    status: 'Healthy',
    supplier: 'EastTech Supplies',
  },
  {
    id: 'I-003',
    name: 'USB-C Charger',
    category: 'Accessories',
    sku: 'CHG-USBC',
    stock: 14,
    min: 5,
    status: 'Healthy',
    supplier: 'Nakuru Gadgets',
  },
]
