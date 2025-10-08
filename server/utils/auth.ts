import jwt from 'jsonwebtoken'
import type { H3Event } from 'h3'

const JWT_SECRET = process.env.JWT_SECRET || 'votre-secret-super-securise-changez-moi'

export const verifyToken = (event: H3Event) => {
  const authHeader = getHeader(event, 'authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw createError({
      statusCode: 401,
      message: 'Token manquant'
    })
  }

  const token = authHeader.substring(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded
  } catch (error) {
    throw createError({
      statusCode: 401,
      message: 'Token invalide'
    })
  }
}

export const requireAuth = (event: H3Event) => {
  return verifyToken(event)
}

export const requireAdmin = (event: H3Event) => {
  const user = verifyToken(event)

  if (user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      message: 'Accès refusé - Admin uniquement'
    })
  }

  return user
}
