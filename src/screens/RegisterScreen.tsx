import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Spinner } from '../components/ui/Spinner'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useAuth } from '../hooks/useAuth'

export function RegisterScreen() {
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const [authError, setAuthError] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<{
    shopName: string
    ownerName: string
    email: string
    phone: string
    password: string
    confirmPassword: string
    acceptTerms: boolean
  }>()
  const watchedPassword = watch('password')
  const passwordValue = watchedPassword ?? ''
  const strength = useMemo(() => {
    if (passwordValue.length >= 10) return 'strong'
    if (passwordValue.length >= 6) return 'good'
    if (passwordValue.length > 0) return 'weak'
    return 'empty'
  }, [passwordValue])

  const strengthLabel =
    strength === 'strong' ? 'Strong' : strength === 'good' ? 'Good' : strength === 'weak' ? 'Weak' : ''

  const onSubmit = handleSubmit(async (data) => {
    setAuthError('')
    const result = await signUp({ email: data.email, role: 'admin' })
    if (result.error) {
      setAuthError(result.error)
      return
    }
    navigate('/dashboard')
  })

  return (
    <ScreenContainer className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-secondary">Create account</p>
        <h2 className="font-heading text-2xl font-semibold">Set up your shop</h2>
        <p className="text-sm text-secondary">
          Create your workspace and invite technicians in minutes.
        </p>
      </div>
      <Card className="space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Shop name"
            placeholder="SmartRepair"
            error={errors.shopName?.message}
            {...register('shopName', { required: 'Shop name is required' })}
          />
          <Input
            label="Owner name"
            placeholder="Matho K."
            error={errors.ownerName?.message}
            {...register('ownerName', { required: 'Owner name is required' })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@shop.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Input
            label="Phone number"
            type="tel"
            placeholder="+254 7XX XXX XXX"
            error={errors.phone?.message}
            {...register('phone', { required: 'Phone number is required' })}
          />
          <Input
            label="Password"
            type="password"
            placeholder="********"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
          <div className="flex items-center gap-2 text-xs text-secondary">
            <div className="flex flex-1 gap-2">
              <span
                className={`h-1 flex-1 rounded-full ${
                  strength === 'weak' || strength === 'good' || strength === 'strong'
                    ? 'bg-amber-400'
                    : 'bg-slate-200'
                }`}
              />
              <span
                className={`h-1 flex-1 rounded-full ${
                  strength === 'good' || strength === 'strong' ? 'bg-emerald-400' : 'bg-slate-200'
                }`}
              />
              <span
                className={`h-1 flex-1 rounded-full ${
                  strength === 'strong' ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              />
            </div>
            <span className="w-12 text-right">{strengthLabel}</span>
          </div>
          <Input
            label="Confirm password"
            type="password"
            placeholder="********"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Confirm your password',
              validate: (value) => value === passwordValue || 'Passwords do not match',
            })}
          />
          <label className="flex items-center gap-2 text-xs text-secondary">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-subtle"
              {...register('acceptTerms', { required: true })}
            />
            I agree to the terms and privacy policy
          </label>
          {errors.acceptTerms ? (
            <p className="text-xs text-error">You must accept the terms to continue.</p>
          ) : null}
          {authError ? <p className="text-xs text-error">{authError}</p> : null}
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner size="sm" /> : 'Create account'}
          </Button>
          <a className="text-xs text-secondary hover:text-primary" href="/login">
            Back to login
          </a>
          <a className="text-xs text-secondary hover:text-primary" href="/user/register">
            Register as customer
          </a>
        </form>
        <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
          Get inventory alerts, repair tracking, and team permissions from day one.
        </div>
      </Card>
    </ScreenContainer>
  )
}


