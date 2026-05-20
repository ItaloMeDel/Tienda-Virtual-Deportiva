import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'
import useStore from '../store/store'
import toast from 'react-hot-toast'
import { resolveAssetUrl } from '../utils/assets'

const Cart = () => {
  const { cart, removeFromCart, updateCart, clearCart } = useStore()
  const [isLoading, setIsLoading] = useState(false)

  const getItemPrice = (item) => Number(item.price) || 0
  const subtotal = cart.reduce((sum, item) => sum + (getItemPrice(item) * (item.quantity || 1)), 0)
  const tax = subtotal * 0.1
  const shipping = subtotal > 100 ? 0 : 10
  const total = subtotal + tax + shipping

  const handleUpdateQuantity = (id, quantity) => {
    if (quantity < 1) {
      removeFromCart(id)
      toast.success('Producto removido')
    } else {
      updateCart(id, quantity)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 py-12">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">Comienza a agregar productos</p>
          <Link to="/catalog" className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent transition">
            Continuar Comprando
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-8">Tu Carrito</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 flex gap-4"
              >
                <img
                  src={resolveAssetUrl(item.mainImage)}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">${getItemPrice(item).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateQuantity(item.id, (item.quantity || 1) - 1)}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  >
                    <FiMinus size={16} />
                  </button>
                  <span className="px-3">{item.quantity || 1}</span>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, (item.quantity || 1) + 1)}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                  >
                    <FiPlus size={16} />
                  </button>
                  <button
                    onClick={() => {
                      removeFromCart(item.id)
                      toast.success('Producto removido')
                    }}
                    className="ml-4 p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 h-fit"
          >
            <h2 className="text-2xl font-bold mb-6">Resumen</h2>

            <div className="space-y-2 mb-6 pb-6 border-b dark:border-gray-700">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuesto (10%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Envío:</span>
                <span>{shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`}</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold mb-6">
              <span>Total:</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>

            <div className="space-y-3">
              <Link
                to="/checkout"
                className="block text-center px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent transition font-semibold"
              >
                Proceder al Checkout
              </Link>
              <Link
                to="/catalog"
                className="block text-center px-6 py-3 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition"
              >
                Continuar Comprando
              </Link>
            </div>

            <button
              onClick={() => {
                clearCart()
                toast.success('Carrito vaciado')
              }}
              className="w-full mt-4 px-6 py-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition"
            >
              Vaciar Carrito
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Cart
