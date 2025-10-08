import { AppDataSource } from '../../db/data-source'
// Removed entity import
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)

    const body = await readBody(event)
    const { code } = body

    if (!code) {
      throw createError({
        statusCode: 400,
        message: 'Le code de la session est requis'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')

    const session = await sessionRepo.findOne({ where: { code: code.toUpperCase() } })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    // Vérifier si l'utilisateur est déjà participant
    const existing = await participantRepo.findOne({
      where: {
        userId: user.id,
        sessionId: session.id
      }
    })

    if (existing) {
      return {
        success: true,
        message: 'Vous êtes déjà dans cette session',
        session: {
          id: session.id,
          name: session.name,
          code: session.code,
          status: session.status,
          currentQuestion: session.currentQuestion
        }
      }
    }

    const participant = participantRepo.create({
      userId: user.id,
      sessionId: session.id,
      isActive: true
    })

    await participantRepo.save(participant)

    return {
      success: true,
      message: 'Vous avez rejoint la session avec succès',
      session: {
        id: session.id,
        name: session.name,
        code: session.code,
        status: session.status,
        currentQuestion: session.currentQuestion
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la connexion à la session'
    })
  }
})
