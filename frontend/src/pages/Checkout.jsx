import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { orderAPI } from '../services/api'
import useStore from '../store/store'
import toast from 'react-hot-toast'

const Checkout = () => {
  const navigate = useNavigate()
  const { cart, clearCart } = useStore()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    billingAddress: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    paymentMethod: 'stripe'
  })
  const [sameBilling, setSameBilling] = useState(true)

  const handleAddressChange = (type, field, value) => {
    setFormData(prev => ({
      ...prev,
      [type]: { ...prev[type], [field]: value }
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!formData.shippingAddress.street) {
        toast.error('Por favor completa la dirección')
        return
      }

      const orderData = {
        cartId: 'temp-cart-id',
        shippingAddress: formData.shippingAddress,
        billingAddress: sameBilling ? formData.shippingAddress : formData.billingAddress,
        paymentMethod: formData.paymentMethod
      }

      const res = await orderAPI.create(orderData)
      toast.success('Orden creada exitosamente')
      clearCart()
      navigate(`/order-confirmation/${res.data.data.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al crear la orden')
    } finally {
      setLoading(false)
    }
  }

  const getItemPrice = (item) => Number(item.price) || 0
  const subtotal = cart.reduce((sum, item) => sum + (getItemPrice(item) * (item.quantity || 1)), 0)
  const tax = subtotal * 0.1
  const shipping = subtotal > 100 ? 0 : 10
  const total = subtotal + tax + shipping

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulario */}
          <motion.form
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleSubmit}
            className="lg:col-span-2 space-y-8"
          >
            {/* Shipping Address */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Dirección de Envío</h2>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Calle"
                  value={formData.shippingAddress.street}
                  onChange={(e) => handleAddressChange('shippingAddress', 'street', e.target.value)}
                  required
                  className="col-span-2 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  placeholder="Ciudad"
                  value={formData.shippingAddress.city}
                  onChange={(e) => handleAddressChange('shippingAddress', 'city', e.target.value)}
                  required
                  className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  placeholder="Estado/Provincia"
                  value={formData.shippingAddress.state}
                  onChange={(e) => handleAddressChange('shippingAddress', 'state', e.target.value)}
                  required
                  className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  placeholder="Código Postal"
                  value={formData.shippingAddress.postalCode}
                  onChange={(e) => handleAddressChange('shippingAddress', 'postalCode', e.target.value)}
                  required
                  className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  placeholder="País"
                  value={formData.shippingAddress.country}
                  onChange={(e) => handleAddressChange('shippingAddress', 'country', e.target.value)}
                  required
                  className="col-span-2 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>

            {/* Billing Address */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <label className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                  className="w-4 h-4"
                />
                <span>La dirección de facturación es la misma</span>
              </label>

              {!sameBilling && (
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Calle"
                    value={formData.billingAddress.street}
                    onChange={(e) => handleAddressChange('billingAddress', 'street', e.target.value)}
                    className="col-span-2 px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  />
                  {/* Similar inputs for billing address */}
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Método de Pago</h2>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="stripe">Tarjeta de Crédito (Stripe)</option>
                <option value="paypal">PayPal</option>
                <option value="bank_transfer">Transferencia Bancaria</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-accent transition disabled:opacity-50"
            >
              {loading ? 'Procesando...' : 'Completar Compra'}
            </button>
          </motion.form>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 h-fit"
          >
            <h2 className="text-2xl font-bold mb-6">Resumen del Pedido</h2>

            <div className="space-y-3 mb-6 pb-6 border-b dark:border-gray-700 max-h-64 overflow-y-auto">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity || 1}</span>
                  <span>${(getItemPrice(item) * (item.quantity || 1)).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 mb-6 pb-6 border-b dark:border-gray-700">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuesto:</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Envío:</span>
                <span>{shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`}</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold text-primary">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
