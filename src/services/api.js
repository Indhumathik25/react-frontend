const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://backend-sece-ecom-vybp.onrender.com'
).replace(/\/+$/, '')
const TOKEN_KEY = 'sece-store-token'

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export async function request(path, { method = 'GET', body, token = getToken(), protectedRequest = false } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw new Error('Unable to reach the store right now. Check your connection and try again.')
  }

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    if (response.status === 401 && protectedRequest) {
      clearToken()
      window.dispatchEvent(new Event('store:session-expired'))
    }

    const validationMessages = data?.errors?.map((error) => error.message).filter(Boolean)
    const message = validationMessages?.length
      ? validationMessages.join('. ')
      : data?.msg || (response.status >= 500
        ? 'The store service is temporarily unavailable. Please try again later.'
        : `Request failed (${response.status}). Please try again.`)
    throw new Error(message)
  }

  return data
}

export const api = {
  login: (credentials) => request('/api/login', { method: 'POST', body: credentials, token: null }),
  register: (details) => request('/api/register', { method: 'POST', body: details, token: null }),
  listProducts: (token, maxlimit = 20) =>
    request(`/products?maxlimit=${maxlimit}`, { token, protectedRequest: true }),
  getProduct: (id, token) =>
    request(`/product?pid=${encodeURIComponent(id)}`, { token, protectedRequest: true }),
  createProduct: (product, token) =>
    request('/products', { method: 'POST', body: product, token, protectedRequest: true }),
  updateProduct: (id, product, token) =>
    request(`/product/${encodeURIComponent(id)}`, { method: 'PATCH', body: product, token, protectedRequest: true }),
  deleteProduct: (id, token) =>
    request(`/product/${encodeURIComponent(id)}`, { method: 'DELETE', token, protectedRequest: true }),
}

export { API_BASE_URL }
