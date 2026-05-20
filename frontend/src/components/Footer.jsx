import React from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi'
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa'

const Footer = () => {
  return (
    <footer className="bg-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="font-bold mb-4">SportStore</h3>
            <p className="text-gray-400 text-sm">
              Tu tienda de confianza para equipamiento deportivo de calidad premium.
            </p>
            <div className="flex gap-4 mt-4">
              <FaFacebook className="cursor-pointer hover:text-primary transition" />
              <FaTwitter className="cursor-pointer hover:text-primary transition" />
              <FaInstagram className="cursor-pointer hover:text-primary transition" />
              <FaLinkedin className="cursor-pointer hover:text-primary transition" />
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Productos</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/catalog" className="hover:text-primary transition">Catálogo</Link></li>
              <li><Link to="/offers" className="hover:text-primary transition">Ofertas</Link></li>
              <li><Link to="/new" className="hover:text-primary transition">Novedades</Link></li>
              <li><Link to="/brands" className="hover:text-primary transition">Marcas</Link></li>
            </ul>
          </div>

          {/* Customer */}
          <div>
            <h4 className="font-semibold mb-4">Cliente</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/faq" className="hover:text-primary transition">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition">Contacto</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition">Privacidad</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition">Términos</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <FiMail /> info@sportstore.com
              </div>
              <div className="flex items-center gap-2">
                <FiPhone /> +1 (555) 123-4567
              </div>
              <div className="flex items-center gap-2">
                <FiMapPin /> 123 Sports Ave, Ciudad
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; 2024 SportStore. Todos los derechos reservados.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <span>Métodos de pago: 💳 Stripe 🏦 Transferencia</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
