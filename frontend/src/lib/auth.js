const TOKEN_KEY = 'parkalert_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_URL || 'http://localhost:5000'
}

async function parseJsonSafe(res) {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return { message: text || 'Unexpected response' }
  }
}

export async function apiRegister(payload) {
  const res = await fetch(`${getApiBaseUrl()}/api/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Registration failed')
  return data
}

export async function apiLogin(payload) {
  const res = await fetch(`${getApiBaseUrl()}/api/users/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Login failed')
  return data
}

export async function apiAddVehicle(payload) {
  const token = getToken()
  if (!token) throw new Error('Please login first.')

  const res = await fetch(`${getApiBaseUrl()}/api/vehicles/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Failed to add vehicle')
  return data
}

export async function apiGetMyVehicles() {
  const token = getToken()
  if (!token) throw new Error('Please login first.')

  const res = await fetch(`${getApiBaseUrl()}/api/vehicles/my`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Failed to fetch vehicles')
  return data
}

export async function apiUpdateVehicle(vehicleId, payload) {
  const token = getToken()
  if (!token) throw new Error('Please login first.')

  const res = await fetch(`${getApiBaseUrl()}/api/vehicles/${vehicleId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Failed to update vehicle')
  return data
}

export async function apiDeleteVehicle(vehicleId) {
  const token = getToken()
  if (!token) throw new Error('Please login first.')

  const res = await fetch(`${getApiBaseUrl()}/api/vehicles/${vehicleId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await parseJsonSafe(res)
  if (!res.ok) throw new Error(data?.message || 'Failed to delete vehicle')
  return data
}


