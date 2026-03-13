import {
  Boxes,
  Bot,
  Home,
  MapPin,
  Mic,
  Settings,
  Sparkles,
  Ticket,
  UserCircle2,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { AuthRole } from '../context/AuthContext'

export type NavItem = {
  label: string
  to: string
  icon?: LucideIcon
}

type UserRouteMeta = {
  title: string
  subtitle: string
}

export const adminBottomTabs: NavItem[] = [
  { label: 'Home', to: '/dashboard', icon: Home },
  { label: 'Repairs', to: '/repairs', icon: Wrench },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Inventory', to: '/inventory', icon: Boxes },
  { label: 'Insights', to: '/insights', icon: Sparkles },
]

export const userBottomTabs: NavItem[] = [
  { label: 'Home', to: '/user/dashboard', icon: Home },
  { label: 'Voice', to: '/user/voice-assistant', icon: Mic },
  { label: 'Tickets', to: '/user/tickets', icon: Ticket },
  { label: 'Stations', to: '/user/stations', icon: MapPin },
]

export const adminMenuItems: NavItem[] = [
  { label: 'Profile', to: '/profile', icon: UserCircle2 },
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'AI Chat Support', to: '/chat', icon: Bot },
  { label: 'Reports', to: '/reports', icon: Sparkles },
]

export const userHeaderRoutes: Record<string, UserRouteMeta> = {
  '/user/dashboard': {
    title: 'Dashboard',
    subtitle: 'Track your repairs in real time',
  },
  '/user/voice-assistant': {
    title: 'Voice Assistant',
    subtitle: 'Report issues using voice input',
  },
  '/user/tickets': {
    title: 'Tickets',
    subtitle: 'Monitor all ticket updates',
  },
  '/user/stations': {
    title: 'Repair Stations',
    subtitle: 'Find nearby service centers',
  },
  '/user/ai-help': {
    title: 'AI Assistant Help',
    subtitle: 'Get guided troubleshooting support',
  },
  '/user/profile': {
    title: 'Profile',
    subtitle: 'Manage your account details',
  },
  '/user/settings': {
    title: 'Settings',
    subtitle: 'Control your dashboard preferences',
  },
  '/user/help-center': {
    title: 'Help Center',
    subtitle: 'Find support resources and guidance',
  },
}

export function getHomeRouteByRole(role: AuthRole) {
  if (role === 'super_admin' || role === 'admin') return '/dashboard'
  return '/user/dashboard'
}
