import http from './http'

/**
 * Register a new user
 * POST /api/auth/register
 * payload: { name, email, phone }
 */
export function register(payload) {
  return http.post('/api/auth/register', payload)
}

/**
 * Login existing user
 * POST /api/auth/login
 * payload: { email, password } (or other credential fields)
 */
export function login(payload) {
  return http.post('/api/auth/login', payload)
}

/**
 * Simple login or register for app users
 * POST /api/app-users/simple-login
 * payload: { fullName, email, phone }
 * returns: { userId, fullName, email }
 */
export async function simpleLogin(payload) {
  const res = await http.post('/api/app-users/simple-login', payload)
  return res.data
}
