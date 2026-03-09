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


