import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiHeart } from 'react-icons/fi'
import useStore from '../store/store'
import Loader from '../components/Loader'
import ProductCard from '../components/ProductCard'
import toast from 'react-hot-toast'
import { resolveAssetUrl } from '../utils/assets'

const ProductDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('M')
  const [selectedColor, setSelectedColor] = useState('Negro')
  const { addToCart, addToWishlist, wishlist } = useStore()

  useEffect(() => {
    if (!id) {
      setError('ID de producto no válido')
      setLoading(false)
      return
    }
    fetchProduct()
  }, [id])

  useEffect(() => {
    if (!product) return
    if (product.sizes?.length) setSelectedSize(product.sizes[0])
    if (product.colors?.length) setSelectedColor(product.colors[0])
  }, [product])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await productAPI.getById(id)
      setProduct(res.data?.data || null)

      if (!res.data?.data) {
        setError('Producto no encontrado')
        return
      }

      try {
        const related = await productAPI.getAll({ limit: 4 })
        setRelatedProducts(related.data?.data?.products || [])
      } catch (err) {
        console.warn('Error loading related products:', err)
      }
    } catch (err) {
      console.error('Error fetching product:', err)
      setError('Error al cargar el producto')
      toast.error('Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loader />

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 py-12">
        <div className="text-center">
          <p className="text-xl text-red-600 dark:text-red-400 mb-4">{error || 'Producto no encontrado'}</p>
          <button
            onClick={() => navigate('/catalog')}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent transition"
          >
            Volver al Catálogo
          </button>
        </div>
      </div>
    )
  }

  const isWishlisted = wishlist.some(item => item.id === product.id)
  const price = Number(product.price) || 0
  const discount = Number(product.discount) || 0
  const discountedPrice = price - (price * discount / 100)
  const availableSizes = product.sizes?.length ? product.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  const availableColors = product.colors?.length ? product.colors : ['Negro', 'Blanco', 'Azul', 'Rojo']

  const handleAddToCart = () => {
    if (product.stock === 0) {
      toast.error('Producto agotado')
      return
    }
    addToCart({
      ...product,
      quantity,
      size: selectedSize,
      color: selectedColor
    })
    toast.success('Producto añadido al carrito')
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Product Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden h-96">
              <img
                src={resolveAssetUrl(product.mainImage)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.ProductImages && product.ProductImages.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {product.ProductImages.map((img, i) => (
                  <img
                    key={i}
                    src={resolveAssetUrl(img.imageUrl)}
                    alt={`${product.name} ${i}`}
                    className="w-full h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
                  />
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-gray-600 dark:text-gray-400">{product.Category?.name}</p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={i < Math.floor(product.rating || 0) ? '⭐' : '☆'}>
                  </span>
                ))}
              </div>
              <span className="text-gray-600">({product.ratingCount || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-primary">
                  ${discountedPrice.toFixed(2)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-gray-500 line-through">
                      ${price.toFixed(2)}
                    </span>
                    <span className="px-3 py-1 bg-primary text-white rounded-full text-sm font-semibold">
                      -{discount}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description || 'Sin descripción disponible'}
            </p>

            {/* Size */}
            <div>
              <label className="block font-semibold mb-2">Talla</label>
              <div className="flex gap-2 flex-wrap">
                {availableSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border-2 transition ${
                      selectedSize === size
                        ? 'border-primary bg-primary text-white'
                        : 'border-gray-300 hover:border-primary dark:border-gray-600'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block font-semibold mb-2">Color</label>
              <div className="flex gap-3 flex-wrap">
                {availableColors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border-2 transition ${
                      selectedColor === color
                        ? 'border-primary bg-primary text-white'
                        : 'border-gray-300 hover:border-primary dark:border-gray-600'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="block font-semibold mb-2">Cantidad</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  -
                </button>
                <span className="px-8 py-2 border rounded-lg dark:border-gray-600">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  +
                </button>
              </div>
            </div>

            {/* Stock */}
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <p className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
                {product.stock > 0 ? `✓ ${product.stock} en stock` : 'Agotado'}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 px-6 py-4 bg-primary text-white rounded-lg hover:bg-accent transition font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiShoppingCart /> Añadir al Carrito
              </button>
              <button
                onClick={() => addToWishlist(product)}
                className={`px-6 py-4 rounded-lg border-2 transition ${
                  isWishlisted
                    ? 'bg-red-100 border-red-300 text-red-600 dark:bg-red-900/20 dark:border-red-600'
                    : 'border-primary text-primary hover:bg-primary hover:text-white dark:border-gray-600'
                }`}
              >
                <FiHeart fill={isWishlisted ? 'currentColor' : 'none'} size={20} />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Productos Relacionados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </section>
        )}

        {/* Reviews Section */}
        <section>
          <h2 className="text-3xl font-bold mb-8">Reseñas ({product.Reviews?.length || 0})</h2>
          <div className="space-y-4">
            {product.Reviews && product.Reviews.length > 0 ? (
              product.Reviews.map((review, i) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold">{review.title}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Por {review.User?.firstName}</p>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <span key={i}>⭐</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Sin reseñas aún</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default ProductDetail
