import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { Card } from '../components/ui/Card'
import { useForm } from 'react-hook-form'
import { Spinner } from '../components/ui/Spinner'

export function ResetPasswordScreen() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>()

  const onSubmit = handleSubmit(async () => {
    await new Promise((resolve) => setTimeout(resolve, 600))
  })

  return (
    <ScreenContainer className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-secondary">Password reset</p>
        <h2 className="font-heading text-2xl font-semibold">Recover access</h2>
        <p className="mt-2 text-sm text-secondary">
          Enter your email and we&apos;ll send reset instructions.
        </p>
      </div>
      <Card className="space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            placeholder="you@shop.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-secondary">
            We will send a secure link that expires after 30 minutes.
          </div>
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner size="sm" /> : 'Send reset link'}
          </Button>
          <a className="text-xs text-secondary hover:text-primary" href="/login">
            Back to login
          </a>
        </form>
      </Card>
    </ScreenContainer>
  )
}
