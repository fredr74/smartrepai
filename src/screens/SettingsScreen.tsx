import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'

export function SettingsScreen() {
  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">Settings</h2>
      <div className="mt-4 space-y-3">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Push Notifications</p>
            <p className="text-xs text-secondary">Repair updates and alerts</p>
          </div>
          <input type="checkbox" className="h-5 w-5 accent-primary" defaultChecked />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">AI Insights</p>
            <p className="text-xs text-secondary">Forecasting & recommendations</p>
          </div>
          <input type="checkbox" className="h-5 w-5 accent-primary" defaultChecked />
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Data Backup</p>
            <p className="text-xs text-secondary">Daily sync to cloud</p>
          </div>
          <input type="checkbox" className="h-5 w-5 accent-primary" />
        </Card>
      </div>
    </ScreenContainer>
  )
}
