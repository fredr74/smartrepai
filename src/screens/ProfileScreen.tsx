import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { ScreenContainer } from '../components/layout/ScreenContainer'

export function ProfileScreen() {
  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">Profile</h2>
      <div className="mt-4 space-y-3">
        <Card>
          <p className="text-xs uppercase tracking-wide text-secondary">Shop</p>
          <p className="mt-2 text-lg font-semibold text-ink">SmartRepair</p>
          <p className="text-xs text-secondary">Nakuru, Kenya</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wide text-secondary">Owner</p>
          <p className="mt-2 text-lg font-semibold text-ink">Matho K.</p>
          <p className="text-xs text-secondary">+254 700 000 000</p>
        </Card>
      </div>
      <Button className="mt-6 w-full" variant="secondary">
        Edit Profile
      </Button>
    </ScreenContainer>
  )
}

