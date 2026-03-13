import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ScreenContainer } from '../components/layout/ScreenContainer'
import { useForm } from 'react-hook-form'
import { Spinner } from '../components/ui/Spinner'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

type InventoryFormMode = 'create' | 'edit'

type InventoryFormProps = {
  mode?: InventoryFormMode
}

export function InventoryFormScreen({ mode = 'create' }: InventoryFormProps) {
  const navigate = useNavigate()
  const { id } = useParams()
  const { inventory, updateInventory, addInventory } = useStore()
  const record = inventory.find((item) => item.id === id) ?? inventory[0]
  const defaults =
    mode === 'edit'
      ? {
          name: record.name,
          category: record.category,
          supplier: record.supplier,
          unitCost: 'KES 6,000',
          sellingPrice: 'KES 10,000',
          minStock: String(record.min),
        }
      : undefined
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{
    name: string
    category: string
    supplier: string
    unitCost: string
    sellingPrice: string
    minStock: string
  }>({
    defaultValues: defaults,
  })

  const onSubmit = handleSubmit(async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    if (mode === 'edit' && record) {
      updateInventory(record.id, {
        name: data.name,
        category: data.category,
        supplier: data.supplier,
        min: Number(data.minStock || record.min),
      })
    } else if (mode === 'create') {
      const nextId = `I-${String(inventory.length + 1).padStart(3, '0')}`
      addInventory({
        id: nextId,
        name: data.name,
        category: data.category,
        sku: `SKU-${nextId}`,
        stock: 0,
        min: Number(data.minStock || 0),
        status: 'Low',
        supplier: data.supplier,
      })
    }
    navigate('/inventory')
  })

  return (
    <ScreenContainer>
      <h2 className="font-heading text-xl font-semibold">
        {mode === 'edit' ? `Edit Item ${id ?? ''}`.trim() : 'Add Inventory Item'}
      </h2>
      <Card className="mt-4 space-y-4">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Item name"
            placeholder="Laptop battery"
            error={errors.name?.message}
            {...register('name', { required: 'Item name is required' })}
          />
          <Input
            label="Category"
            placeholder="Power, Screens, Accessories"
            error={errors.category?.message}
            {...register('category', { required: 'Category is required' })}
          />
          <Input
            label="Supplier"
            placeholder="Supplier name"
            error={errors.supplier?.message}
            {...register('supplier', { required: 'Supplier is required' })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Unit cost"
              placeholder="KES 0.00"
              error={errors.unitCost?.message}
              {...register('unitCost', { required: 'Unit cost is required' })}
            />
            <Input
              label="Selling price"
              placeholder="KES 0.00"
              error={errors.sellingPrice?.message}
              {...register('sellingPrice', { required: 'Selling price is required' })}
            />
          </div>
          <Input
            label="Minimum stock level"
            placeholder="0"
            error={errors.minStock?.message}
            {...register('minStock', { required: 'Minimum stock is required' })}
          />
          <div className="flex gap-3">
            <Button className="flex-1" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Spinner size="sm" /> : mode === 'edit' ? 'Update Item' : 'Save Item'}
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
