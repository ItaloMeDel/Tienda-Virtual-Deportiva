import React, { useState, useEffect } from 'react'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import HeroSection from '../components/HeroSection'
import Loader, { SkeletonLoader } from '../components/Loader'
import { motion } from 'framer-motion'

const Home = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await productAPI.getAll({ limit: 8, sort: '-featured' })
        setProducts(res.data?.data?.products || [])
      } catch (err) {
        console.error('Error fetching products:', err)
        setError('Error al cargar productos')
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  return (
    <div>
      <HeroSection />

      {/* Featured Products */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12"
          >
            <h2 className="text-4xl font-bold mb-2">Productos Destacados</h2>
            <p className="text-gray-600 dark:text-gray-400">Descubre nuestros artículos más populares</p>
          </motion.div>

          {loading ? (
            <SkeletonLoader />
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">No hay productos disponibles</p>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-12">Categorías</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {['Zapatos', 'Ropa', 'Accesorios', 'Equipamiento'].map((cat, i) => (
              <motion.div
                key={cat}
                whileHover={{ scale: 1.05 }}
                className="bg-white dark:bg-gray-900 rounded-lg p-8 text-center cursor-pointer shadow-lg"
              >
                <div className="text-5xl mb-4">{['👟', '👕', '🎒', '🏋️'][i]}</div>
                <h3 className="font-bold text-lg">{cat}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Brands */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-12 text-center">Marcas Disponibles</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center">
            {['Nike', 'Adidas', 'Puma', 'Under Armour'].map((brand) => (
              <div key={brand} className="text-center text-2xl font-bold text-gray-400 hover:text-primary transition cursor-pointer">
                {brand}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 gradient-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">¡Únete a Nuestra Comunidad!</h2>
          <p className="text-lg mb-8">Recibe ofertas exclusivas y novedades directamente en tu email</p>
          <form className="flex max-w-md mx-auto gap-2">
            <input
              type="email"
              placeholder="Tu email..."
              className="flex-1 px-4 py-3 rounded-lg text-dark focus:outline-none"
            />
            <button type="submit" className="px-6 py-3 bg-dark rounded-lg font-semibold hover:bg-gray-900 transition">
              Suscribirse
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default Home
