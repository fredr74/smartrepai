import { Card } from '../components/ui/Card'
import { ScreenContainer } from '../components/layout/ScreenContainer'

export function InsightsScreen() {
  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">AI Insights</h2>
      <div className="mt-4 space-y-3">
        <Card>
          <p className="text-sm font-semibold text-ink">Repair time prediction accuracy: 91%</p>
          <p className="mt-2 text-xs text-secondary">Up 5% since last month.</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">
            Forecast: 18 laptop repairs expected next week.
          </p>
          <p className="mt-2 text-xs text-secondary">Suggested: stock 12 batteries.</p>
        </Card>
      </div>
    </ScreenContainer>
  )
}
