import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useForm } from 'react-hook-form'
import { Spinner } from '../components/ui/Spinner'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

type CustomerFormMode = 'create' | 'edit'

type CustomerFormProps = {
  mode?: CustomerFormMode
}

export function CustomerFormScreen({ mode = 'create' }: CustomerFormProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const { customers, updateCustomer, addCustomer } = useStore()
  const record = customers.find((item) => item.id === id) ?? customers[0]
  const defaults =
    mode === 'edit'
      ? {
          name: record.name,
          phone: record.phone,
          email: record.email,
          address: record.address,
          notes: record.notes,
        }
      : undefined
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{
    name: string
    phone: string
    email: string
    address: string
    notes: string
  }>({
    defaultValues: defaults,
  })

  const onSubmit = handleSubmit(async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    if (mode === 'edit' && record) {
      updateCustomer(record.id, {
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        notes: data.notes,
      })
    } else if (mode === 'create') {
      const nextId = `C-${String(customers.length + 1).padStart(3, '0')}`
      addCustomer({
        id: nextId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        notes: data.notes,
      })
    }
    navigate('/customers')
  })

  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">
        {mode === 'edit' ? `Edit Customer ${id ?? ''}`.trim() : 'New Customer'}
      </h2>
      <Card className="mt-4 space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Full name"
            placeholder="Customer name"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />
          <Input
            label="Phone number"
            placeholder="+254 7XX XXX XXX"
            error={errors.phone?.message}
            {...register('phone', { required: 'Phone is required' })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="customer@email.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <label className="flex flex-col gap-2 text-sm text-ink">
            <span className="font-medium">Address</span>
            <textarea
              className="min-h-[90px] rounded-xl border border-subtle bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              {...register('address')}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink">
            <span className="font-medium">Notes</span>
            <textarea
              className="min-h-[90px] rounded-xl border border-subtle bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              {...register('notes')}
            />
          </label>
          <div className="flex gap-3">
            <Button className="flex-1" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Spinner size="sm" /> : mode === 'edit' ? 'Update Customer' : 'Save Customer'}
            </Button>
            <Button variant="ghost" className="flex-1" type="button" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </ScreenContainer>
  )
}
