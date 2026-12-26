// configure-pages may return an empty path or omit its trailing slash.
// Vite exposes the unmodified base in import.meta.env.BASE_URL.
export function pagesBase(path = '') {
  const value = path.trim().replace(/^\/+|\/+$/g, '')
  return !value || value === '.' ? './' : '/' + value + '/'
}
