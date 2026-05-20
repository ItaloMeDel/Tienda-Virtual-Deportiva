import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error rendering app:', error, errorInfo)
  }

  handleReload = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
          <div className="max-w-md text-center bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
            <h1 className="text-2xl font-bold mb-3">Algo salio mal</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              La pagina encontro un error inesperado. Puedes recargar para intentarlo nuevamente.
            </p>
            <button
              onClick={this.handleReload}
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent transition"
            >
              Recargar
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
