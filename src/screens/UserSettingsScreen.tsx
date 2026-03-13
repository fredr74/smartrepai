import { useEffect, useState } from 'react'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'

export function UserSettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [autoUpdatesEnabled, setAutoUpdatesEnabled] = useState(true)

  useEffect(() => {
    const notifications = localStorage.getItem('smartrepair.user.notifications')
    const updates = localStorage.getItem('smartrepair.user.autoupdates')
    if (notifications) setNotificationsEnabled(notifications === 'true')
    if (updates) setAutoUpdatesEnabled(updates === 'true')
  }, [])

  return (
    <ScreenContainer className="max-w-6xl space-y-6 pb-32 pt-6">
      <section className="rounded-3xl border border-subtle bg-white p-6 shadow-soft md:p-8">
        <h2 className="font-heading text-3xl font-semibold text-ink md:text-4xl">Settings</h2>
        <p className="mt-2 text-base text-secondary md:text-lg">
          Control your dashboard preferences.
        </p>

        <Card className="mt-6 space-y-4">
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-subtle px-4 py-3 text-left"
            onClick={() => {
              const next = !notificationsEnabled
              setNotificationsEnabled(next)
              localStorage.setItem('smartrepair.user.notifications', String(next))
            }}
          >
            <span className="text-sm text-ink">Enable activity notifications</span>
            <span className="text-xs text-secondary">{notificationsEnabled ? 'On' : 'Off'}</span>
          </button>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-subtle px-4 py-3 text-left"
            onClick={() => {
              const next = !autoUpdatesEnabled
              setAutoUpdatesEnabled(next)
              localStorage.setItem('smartrepair.user.autoupdates', String(next))
            }}
          >
            <span className="text-sm text-ink">Enable automatic ticket updates</span>
            <span className="text-xs text-secondary">{autoUpdatesEnabled ? 'On' : 'Off'}</span>
          </button>
        </Card>
      </section>
    </ScreenContainer>
  )
}
