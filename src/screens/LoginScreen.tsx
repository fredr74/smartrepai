import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Spinner } from '../components/ui/Spinner'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useAuth } from '../hooks/useAuth'

export function LoginScreen() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [authError, setAuthError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string; password: string }>()

  const onSubmit = handleSubmit(async (data) => {
    setAuthError('')
    const result = await signIn(data.email, data.password, 'admin')
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/dashboard')
  })

  return (
    <ScreenContainer className="flex min-h-[calc(100vh-96px)] flex-col justify-center gap-6">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-secondary">SmartRepair</p>
        <h2 className="font-heading text-2xl font-semibold">Welcome back</h2>
        <p className="text-sm text-secondary">Sign in to manage repairs and inventory.</p>
        <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-secondary">
          <span className="rounded-full bg-slate-100 px-3 py-1">Secure access</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">Audit ready</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">Fast sync</span>
        </div>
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
          <Input
            label="Password"
            type="password"
            placeholder="********"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
          {authError ? <p className="text-xs text-error">{authError}</p> : null}
          <label className="flex items-center gap-2 text-xs text-secondary">
            <input type="checkbox" className="h-4 w-4 rounded border-subtle" />
            Remember me
          </label>
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner size="sm" /> : 'Login'}
          </Button>
          <div className="flex items-center justify-between text-xs text-secondary">
            <a className="hover:text-primary" href="/reset-password">
              Forgot password?
            </a>
            <a className="hover:text-primary" href="/register">
              Admin sign up
            </a>
          </div>
          <a className="block text-center text-xs text-secondary hover:text-primary" href="/user/login">
            Login as customer
          </a>
        </form>
        <div className="rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
          Secure access with role-based permissions and audit-ready activity logs.
        </div>
      </Card>
    </ScreenContainer>
  )
}
