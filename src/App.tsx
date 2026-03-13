import { useState } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import type { AuthRole } from './context/AuthContext'
import { BottomTabs } from './components/layout/BottomTabs'
import { Header } from './components/layout/Header'
import { SideMenu } from './components/layout/SideMenu'
import { UserBottomTabs } from './components/layout/UserBottomTabs'
import { UserHeader } from './components/layout/UserHeader'
import { DashboardScreen } from './screens/DashboardScreen'
import { RepairsListScreen } from './screens/RepairsListScreen'
import { CustomersListScreen } from './screens/CustomersListScreen'
import { InventoryListScreen } from './screens/InventoryListScreen'
import { InsightsScreen } from './screens/InsightsScreen'
import { LoginScreen } from './screens/LoginScreen'
import { RegisterScreen } from './screens/RegisterScreen'
import { ResetPasswordScreen } from './screens/ResetPasswordScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { ReportsScreen } from './screens/ReportsScreen'
import { ChatScreen } from './screens/ChatScreen'
import { RepairDetailsScreen } from './screens/RepairDetailsScreen'
import { RepairFormScreen } from './screens/RepairFormScreen'
import { CustomerDetailsScreen } from './screens/CustomerDetailsScreen'
import { CustomerFormScreen } from './screens/CustomerFormScreen'
import { InventoryDetailsScreen } from './screens/InventoryDetailsScreen'
import { InventoryFormScreen } from './screens/InventoryFormScreen'
import { UserDashboardScreen } from './screens/UserDashboardScreen'
import { UserVoiceAssistantScreen } from './screens/UserVoiceAssistantScreen'
import { UserTicketsScreen } from './screens/UserTicketsScreen'
import { UserStationsScreen } from './screens/UserStationsScreen'
import { UserAiHelpScreen } from './screens/UserAiHelpScreen'
import { UserProfileScreen } from './screens/UserProfileScreen'
import { UserSettingsScreen } from './screens/UserSettingsScreen'
import { UserHelpCenterScreen } from './screens/UserHelpCenterScreen'
import { UserLoginScreen } from './screens/UserLoginScreen'
import { UserRegisterScreen } from './screens/UserRegisterScreen'
import { getHomeRouteByRole } from './config/navigation'

function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.12),_transparent_55%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] pb-24">
      <Header onMenuClick={() => setMenuOpen(true)} />
      {children}
      <BottomTabs />
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  )
}

function UserAppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,116,144,0.16),_transparent_60%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] pb-24">
      <UserHeader />
      {children}
      <UserBottomTabs />
    </div>
  )
}

function getRoleHome(role: AuthRole) {
  return getHomeRouteByRole(role)
}

function canAccessRole(userRole: AuthRole, requiredRole: AuthRole) {
  if (userRole === 'super_admin') return true
  return userRole === requiredRole
}

function ProtectedRoute({ children, role }: { children: React.ReactNode; role: AuthRole }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6 text-sm text-secondary">Loading...</div>
  if (!user) {
    return <Navigate to={role === 'admin' ? '/login' : '/user/login'} replace />
  }
  if (!canAccessRole(user.role, role)) return <Navigate to={getRoleHome(user.role)} replace />
  return <>{children}</>
}

function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6 text-sm text-secondary">Loading...</div>
  if (user) return <Navigate to={getRoleHome(user.role)} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <DashboardScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <RepairsListScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs/new"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <RepairFormScreen mode="create" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs/:id"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <RepairDetailsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/repairs/:id/edit"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <RepairFormScreen mode="edit" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <CustomersListScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/new"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <CustomerFormScreen mode="create" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <CustomerDetailsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/:id/edit"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <CustomerFormScreen mode="edit" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <InventoryListScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/new"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <InventoryFormScreen mode="create" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/:id"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <InventoryDetailsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory/:id/edit"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <InventoryFormScreen mode="edit" />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/insights"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <InsightsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <ProfileScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <SettingsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <ReportsScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute role="admin">
              <AppShell>
                <ChatScreen />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route path="/help-center" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserDashboardScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/voice-assistant"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserVoiceAssistantScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/tickets"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserTicketsScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/stations"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserStationsScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/ai-help"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserAiHelpScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/profile"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserProfileScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/settings"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserSettingsScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/help-center"
          element={
            <ProtectedRoute role="user">
              <UserAppShell>
                <UserHelpCenterScreen />
              </UserAppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginScreen />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <RegisterScreen />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/user/login"
          element={
            <GuestOnlyRoute>
              <UserLoginScreen />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/user/register"
          element={
            <GuestOnlyRoute>
              <UserRegisterScreen />
            </GuestOnlyRoute>
          }
        />
        <Route path="/reset-password" element={<ResetPasswordScreen />} />
      </Routes>
    </BrowserRouter>
  )
}
