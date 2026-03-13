import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Spinner } from '../components/ui/Spinner'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useAuth } from '../hooks/useAuth'

export function UserLoginScreen() {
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
    const result = await signIn(data.email, data.password, 'user')
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/user/dashboard')
  })

  return (
    <ScreenContainer className="flex min-h-[calc(100vh-96px)] flex-col justify-center gap-6">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-secondary">SmartRepair user portal</p>
        <h2 className="font-heading text-2xl font-semibold">Customer login</h2>
        <p className="text-sm text-secondary">Sign in to track your repair status and history.</p>
      </div>
      <Card className="space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            placeholder="you@email.com"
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
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner size="sm" /> : 'Login'}
          </Button>
          <div className="flex items-center justify-between text-xs text-secondary">
            <a className="hover:text-primary" href="/user/register">
              Create account
            </a>
            <a className="hover:text-primary" href="/login">
              Login as admin
            </a>
          </div>
        </form>
      </Card>
    </ScreenContainer>
  )
}
