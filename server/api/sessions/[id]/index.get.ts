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
    const userRepo = AppDataSource.getRepository('User')

    const session = await sessionRepo.findOne({
      where: { id: parseInt(id) }
    })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    // Récupérer l'admin
    const admin = await userRepo.findOne({
      where: { id: session.adminId }
    })

    // Récupérer les participants
    const participants = await participantRepo.find({
      where: { sessionId: session.id }
    })

    // Récupérer les users des participants
    const participantsWithUsers = await Promise.all(
      participants.map(async (p) => {
        const user = await userRepo.findOne({
          where: { id: p.userId }
        })
        return {
          id: p.id,
          user: {
            id: user.id,
            name: user.name
          },
          joinedAt: p.joinedAt
        }
      })
    )

    return {
      session: {
        id: session.id,
        name: session.name,
        code: session.code,
        status: session.status,
        currentQuestion: session.currentQuestion,
        questionPhase: session.questionPhase,
        admin: {
          id: admin.id,
          name: admin.name
        }
      },
      participants: participantsWithUsers
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération de la session'
    })
  }
})
