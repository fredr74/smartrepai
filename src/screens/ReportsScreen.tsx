import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'

export function ReportsScreen() {
  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">Reports</h2>
      <div className="mt-4 space-y-3">
        <Card>
          <p className="text-sm font-semibold text-ink">Weekly Revenue</p>
          <p className="mt-2 text-xs text-secondary">KES 420,000 · +9%</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">Completion Rate</p>
          <p className="mt-2 text-xs text-secondary">92% repairs delivered on time</p>
        </Card>
      </div>
    </ScreenContainer>
  )
}
