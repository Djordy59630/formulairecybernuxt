import { AppDataSource } from '../../../db/data-source'
// Removed entity import
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)

    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID de session manquant'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')

    const session = await sessionRepo.findOne({
      where: { id: parseInt(id) },
      relations: ['admin']
    })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    // Récupérer les participants
    const participants = await participantRepo.find({
      where: { sessionId: session.id },
      relations: ['user']
    })

    return {
      session: {
        id: session.id,
        name: session.name,
        code: session.code,
        status: session.status,
        currentQuestion: session.currentQuestion,
        admin: {
          id: session.admin.id,
          name: session.admin.name
        }
      },
      participants: participants.map(p => ({
        id: p.id,
        user: {
          id: p.user.id,
          name: p.user.name
        },
        joinedAt: p.joinedAt
      }))
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération de la session'
    })
  }
})
