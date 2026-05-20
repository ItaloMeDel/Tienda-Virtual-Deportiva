const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const apiOrigin = apiUrl.replace(/\/api\/?$/, '')

export const resolveAssetUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/400?text=No+Image'
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  if (url.startsWith('/uploads/')) return `${apiOrigin}${url}`
  return url
}
