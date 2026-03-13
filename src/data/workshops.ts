export type Workshop = {
  id: string
  name: string
  lat: number
  lng: number
  address: string
  hours: string
  rating: number
  specialties: string[]
}

export const workshops: Workshop[] = [
  {
    id: 'workshop-1',
    name: 'SmartFix Downtown',
    lat: -1.2831,
    lng: 36.8219,
    address: 'Moi Ave, Nairobi CBD',
    hours: 'Open 8:00 AM - 8:00 PM',
    rating: 4.8,
    specialties: ['Phones', 'Tablets', 'Screen replacement'],
  },
  {
    id: 'workshop-2',
    name: 'TechCare Westlands',
    lat: -1.2656,
    lng: 36.8025,
    address: 'Westlands Rd, Nairobi',
    hours: 'Open 9:00 AM - 7:00 PM',
    rating: 4.6,
    specialties: ['Laptops', 'Data recovery', 'Diagnostics'],
  },
  {
    id: 'workshop-3',
    name: 'Laptop Lab Karen',
    lat: -1.318,
    lng: 36.7073,
    address: 'Karen Rd, Nairobi',
    hours: 'Open 10:00 AM - 6:00 PM',
    rating: 4.5,
    specialties: ['Laptops', 'Motherboard repair'],
  },
  {
    id: 'workshop-4',
    name: 'Quick PC Ngara',
    lat: -1.2684,
    lng: 36.8282,
    address: 'Ngara Rd, Nairobi',
    hours: 'Open 8:30 AM - 7:30 PM',
    rating: 4.4,
    specialties: ['Desktops', 'Networking', 'Virus removal'],
  },
  {
    id: 'workshop-5',
    name: 'Printer Pro Industrial Area',
    lat: -1.3124,
    lng: 36.8533,
    address: 'Enterprise Rd, Industrial Area',
    hours: 'Open 9:00 AM - 5:30 PM',
    rating: 4.3,
    specialties: ['Printers', 'Copiers', 'Maintenance'],
  },
  {
    id: 'workshop-6',
    name: 'HomeNet Router Clinic',
    lat: -1.2921,
    lng: 36.7892,
    address: 'Ngong Rd, Nairobi',
    hours: 'Open 8:00 AM - 6:00 PM',
    rating: 4.2,
    specialties: ['Wi-Fi', 'Routers', 'Smart home'],
  },
]
