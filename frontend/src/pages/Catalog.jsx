import React, { useState, useEffect } from 'react'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'
import Loader, { SkeletonLoader } from '../components/Loader'
import { motion } from 'framer-motion'
import { FiFilter } from 'react-icons/fi'
import toast from 'react-hot-toast'

const Catalog = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [pagination, setPagination] = useState({ total: 0 })
  const [filters, setFilters] = useState({
    page: 1,
    limit: 60,
    search: '',
    minPrice: 0,
    maxPrice: 500,
    category: '',
    sort: '-createdAt'
  })

  useEffect(() => {
    fetchProducts()
  }, [filters])

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await productAPI.getAll(filters)
      const productsArray = res.data?.data?.products || []

      setProducts(productsArray)
      setPagination(res.data?.data?.pagination || { total: productsArray.length })
    } catch (err) {
      console.error('Error fetching products:', err)
      console.error('Error message:', err.message)
      console.error('Error response:', err.response)
      setError('Error al cargar productos. Intenta nuevamente.')
      setProducts([])
      toast.error('Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 text-xl mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent transition"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-2">Catálogo de Productos</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          {loading ? 'Cargando...' : `${products.length} de ${pagination.total || products.length} productos encontrados`}
        </p>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 bg-white dark:bg-gray-800 rounded-lg p-6 h-fit`}
          >
            <button onClick={() => setShowFilters(false)} className="md:hidden float-right mb-4">
              ✕
            </button>
            <h3 className="font-bold text-lg mb-6">Filtros</h3>

            {/* Búsqueda */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Buscar</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                placeholder="Buscar..."
                className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            {/* Precio */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Precio: ${filters.minPrice} - ${filters.maxPrice}</label>
              <input
                type="range"
                min="0"
                max="500"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value), page: 1 })}
                className="w-full"
              />
            </div>

            {/* Ordenamiento */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Ordenar</label>
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}
                className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="-createdAt">Más Recientes</option>
                <option value="price">Precio: Menor a Mayor</option>
                <option value="-price">Precio: Mayor a Menor</option>
                <option value="-rating">Mejor Valorado</option>
              </select>
            </div>

            <button
              onClick={() => setFilters({ page: 1, limit: 60, search: '', minPrice: 0, maxPrice: 500, category: '', sort: '-createdAt' })}
              className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition"
            >
              Limpiar Filtros
            </button>
          </motion.div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden mb-4 flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg"
            >
              <FiFilter /> Filtros
            </button>

            {loading ? (
              <SkeletonLoader />
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => {
                  if (!product) return null
                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">No se encontraron productos</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Catalog
