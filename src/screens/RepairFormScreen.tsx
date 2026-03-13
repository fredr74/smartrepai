import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useForm } from 'react-hook-form'
import { Spinner } from '../components/ui/Spinner'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useState } from 'react'
import { Modal } from '../components/ui/Modal'

type RepairFormMode = 'create' | 'edit'

type RepairFormProps = {
  mode?: RepairFormMode
}

export function RepairFormScreen({ mode = 'create' }: RepairFormProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const { repairs, customers, updateRepair, addRepair, addCustomer } = useStore()
  const [customerModalOpen, setCustomerModalOpen] = useState(false)
  const [newCustomerName, setNewCustomerName] = useState('')
  const [newCustomerPhone, setNewCustomerPhone] = useState('')
  const [newCustomerEmail, setNewCustomerEmail] = useState('')
  const record = repairs.find((item) => item.id === id) ?? repairs[0]
  const defaults =
    mode === 'edit'
      ? {
          customer: record.customerName,
          deviceType: record.device.split(' ')[0],
          deviceModel: record.device,
          issueDescription: record.notes,
          priority: record.priority,
          technician: record.technician,
          estimatedCost: 'KES 12,000',
        }
      : undefined
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<{
    customer: string
    deviceType: string
    deviceModel: string
    issueDescription: string
    priority: string
    technician: string
    estimatedCost: string
  }>({
    defaultValues: defaults,
  })

  const onSubmit = handleSubmit(async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    if (mode === 'edit' && record) {
      updateRepair(record.id, {
        customerName: data.customer,
        device: data.deviceModel,
        priority: data.priority as 'Low' | 'Medium' | 'High',
        technician: data.technician,
        notes: data.issueDescription,
      })
    } else if (mode === 'create') {
      const linkedCustomer = customers.find((customer) => customer.name === data.customer)
      const nextId = `R-${String(repairs.length + 1).padStart(3, '0')}`
      addRepair({
        id: nextId,
        customerId: linkedCustomer?.id ?? 'C-NEW',
        customerName: data.customer,
        device: data.deviceModel,
        status: 'Pending',
        eta: 'TBD',
        priority: data.priority as 'Low' | 'Medium' | 'High',
        technician: data.technician,
        notes: data.issueDescription,
      })
    }
    navigate('/repairs')
  })

  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">
        {mode === 'edit' ? `Edit Repair ${id ?? ''}`.trim() : 'New Repair'}
      </h2>
      <Card className="mt-4 space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="flex w-full flex-col gap-2 text-sm text-ink">
            <span className="flex items-center justify-between">
              <span className="font-medium">Customer profile</span>
              <button
                type="button"
                className="text-xs font-semibold text-primary"
                onClick={() => setCustomerModalOpen(true)}
              >
                Add new
              </button>
            </span>
            <select
              className="min-h-[44px] rounded-xl border border-subtle bg-white px-4 py-2 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              defaultValue={mode === 'edit' ? record?.customerName ?? '' : ''}
              {...register('customer', { required: 'Customer is required' })}
            >
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.name}>
                  {customer.name} - {customer.phone}
                </option>
              ))}
            </select>
            {errors.customer ? (
              <span className="text-xs text-error">{errors.customer.message}</span>
            ) : null}
          </label>
          <label className="flex w-full flex-col gap-2 text-sm text-ink">
            <span className="font-medium">Device type</span>
            <select
              className="min-h-[44px] rounded-xl border border-subtle bg-white px-4 py-2 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              {...register('deviceType', { required: 'Device type is required' })}
            >
              <option value="">Select type</option>
              <option value="Phone">Phone</option>
              <option value="Laptop">Laptop</option>
              <option value="Tablet">Tablet</option>
              <option value="Desktop">Desktop</option>
            </select>
            {errors.deviceType ? (
              <span className="text-xs text-error">{errors.deviceType.message}</span>
            ) : null}
          </label>
          <Input
            label="Device model"
            placeholder="e.g., Dell XPS 13"
            error={errors.deviceModel?.message}
            {...register('deviceModel', { required: 'Device model is required' })}
          />
          <label className="flex flex-col gap-2 text-sm text-ink">
            <span className="font-medium">Issue description</span>
            <textarea
              className="min-h-[120px] rounded-xl border border-subtle bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
              {...register('issueDescription', { required: 'Describe the issue' })}
            />
            {errors.issueDescription ? (
              <span className="text-xs text-error">{errors.issueDescription.message}</span>
            ) : null}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex w-full flex-col gap-2 text-sm text-ink">
              <span className="font-medium">Priority</span>
              <select
                className="min-h-[44px] rounded-xl border border-subtle bg-white px-4 py-2 text-sm shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-200"
                {...register('priority', { required: 'Priority is required' })}
              >
                <option value="">Select priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority ? (
                <span className="text-xs text-error">{errors.priority.message}</span>
              ) : null}
            </label>
            <Input
              label="Technician"
              placeholder="Assign technician"
              error={errors.technician?.message}
              {...register('technician', { required: 'Technician is required' })}
            />
          </div>
          <Input
            label="Estimated cost"
            placeholder="KES 0.00"
            error={errors.estimatedCost?.message}
            {...register('estimatedCost', { required: 'Estimated cost is required' })}
          />
          <div className="flex gap-3">
            <Button className="flex-1" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Spinner size="sm" /> : mode === 'edit' ? 'Update Repair' : 'Save Repair'}
            </Button>
            <Button variant="ghost" className="flex-1" type="button" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
      <Modal
        open={customerModalOpen}
        title="Add Customer"
        description="Create a new customer profile without leaving this repair."
      >
        <div className="space-y-3">
          <Input
            label="Full name"
            placeholder="Customer name"
            value={newCustomerName}
            onChange={(event) => setNewCustomerName(event.target.value)}
          />
          <Input
            label="Phone number"
            placeholder="+254 7XX XXX XXX"
            value={newCustomerPhone}
            onChange={(event) => setNewCustomerPhone(event.target.value)}
          />
          <Input
            label="Email"
            placeholder="customer@email.com"
            value={newCustomerEmail}
            onChange={(event) => setNewCustomerEmail(event.target.value)}
          />
          <div className="flex gap-3">
            <Button
              className="flex-1"
              onClick={() => {
                const nextId = `C-${String(customers.length + 1).padStart(3, '0')}`
                addCustomer({
                  id: nextId,
                  name: newCustomerName || 'New Customer',
                  phone: newCustomerPhone || '+254 700 000 000',
                  email: newCustomerEmail || '',
                  address: '',
                  notes: '',
                })
                setValue('customer', newCustomerName || 'New Customer')
                setCustomerModalOpen(false)
                setNewCustomerName('')
                setNewCustomerPhone('')
                setNewCustomerEmail('')
              }}
            >
              Save customer
            </Button>
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setCustomerModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </ScreenContainer>
  )
}
