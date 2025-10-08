import { AppDataSource } from '../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    // Vérifier que l'utilisateur est admin
    const user = requireAdmin(event)

    const sessionRepo = AppDataSource.getRepository('Session')
    const sessions = await sessionRepo.find({
      order: { createdAt: 'DESC' }
    })

    return {
      sessions
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération des sessions'
    })
  }
})
