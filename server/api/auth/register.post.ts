import { AppDataSource } from '../../db/data-source'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'votre-secret-super-securise-changez-moi'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { email, name, password, role } = body

    if (!email || !name || !password) {
      throw createError({
        statusCode: 400,
        message: 'Email, nom et mot de passe sont requis'
      })
    }

    const userRepo = AppDataSource.getRepository('User')

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await userRepo.findOne({ where: { email } })
    if (existingUser) {
      throw createError({
        statusCode: 409,
        message: 'Cet email est déjà utilisé'
      })
    }

    // Créer l'utilisateur (pas de hash comme demandé)
    const user = userRepo.create({
      email,
      name,
      password, // Stockage en clair comme demandé
      role: role || 'user'
    })

    await userRepo.save(user)

    // Créer le token JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return {
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de l\'inscription'
    })
  }
})
