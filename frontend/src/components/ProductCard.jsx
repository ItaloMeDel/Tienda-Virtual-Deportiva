import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiHeart, FiShoppingCart } from 'react-icons/fi'
import useStore from '../store/store'
import toast from 'react-hot-toast'
import { resolveAssetUrl } from '../utils/assets'

const ProductCard = ({ product }) => {
  const { addToCart, addToWishlist, wishlist } = useStore()
  if (!product) return null

  const isWishlisted = wishlist.some(item => item.id === product.id)
  const rating = Math.floor(Number(product.rating) || 0)
  const ratingCount = product.ratingCount || 0
  const discount = Number(product.discount) || 0
  const price = Number(product.price) || 0

  const handleAddToCart = () => {
    addToCart(product)
    toast.success('Producto añadido al carrito')
  }

  const handleWishlist = () => {
    addToWishlist(product)
    toast.success('Añadido a favoritos')
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-gray-900 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-800 h-48">
        <img
          src={resolveAssetUrl(product.mainImage)}
          alt={product.name || 'Producto'}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400?text=Error'
          }}
        />
        {discount > 0 && (
          <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded text-sm font-semibold">
            -{discount}%
          </div>
        )}
        {product.featured && (
          <div className="absolute top-2 left-2 bg-accent text-white px-2 py-1 rounded text-xs">
            Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-gray-800 dark:text-white truncate hover:text-primary transition">
            {product.name || 'Sin nombre'}
          </h3>
        </Link>

        {/* Category */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {product.Category?.name || 'Sin categoría'}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <span key={i} className={i < rating ? '⭐' : '☆'}>
              </span>
            ))}
          </div>
          <span className="text-xs text-gray-500">({ratingCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xl font-bold text-primary">
              ${(price - (price * discount / 100)).toFixed(2)}
            </span>
            {discount > 0 && (
              <span className="text-sm text-gray-500 line-through ml-2">
                ${price.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-accent transition flex items-center justify-center gap-2"
          >
            <FiShoppingCart size={16} /> Añadir
          </button>
          <button
            onClick={handleWishlist}
            className={`px-4 py-2 rounded-lg border transition ${
              isWishlisted
                ? 'bg-red-100 border-red-300 text-red-600 dark:bg-red-900/20 dark:border-red-600'
                : 'border-gray-300 text-gray-600 hover:border-primary hover:text-primary dark:border-gray-600'
            }`}
          >
            <FiHeart fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default ProductCard
