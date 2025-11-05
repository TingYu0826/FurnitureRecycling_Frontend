import http from './http'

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

