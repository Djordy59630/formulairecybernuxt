import { AppDataSource } from '../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)

    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const sessionRepo = AppDataSource.getRepository('Session')

    // Récupérer tous les participants actifs de l'utilisateur
    const participants = await participantRepo.find({
      where: {
        userId: user.id,
        isActive: true
      }
    })

    if (!participants || participants.length === 0) {
      return {
        session: null
      }
    }

    // Récupérer toutes les sessions correspondantes
    const sessionIds = participants.map(p => p.sessionId)
    const sessions = await sessionRepo.find({
      where: sessionIds.map(id => ({ id }))
    })

    if (!sessions || sessions.length === 0) {
      return {
        session: null
      }
    }

    // Prioriser : 1) sessions en attente, 2) sessions actives, 3) la plus récente (ID max)
    const waitingSessions = sessions.filter(s => s.status === 'waiting')
    const activeSessions = sessions.filter(s => s.status === 'active')

    let session
    if (waitingSessions.length > 0) {
      // Prendre la session en attente la plus récente
      session = waitingSessions.sort((a, b) => b.id - a.id)[0]
    } else if (activeSessions.length > 0) {
      // Prendre la session active la plus récente
      session = activeSessions.sort((a, b) => b.id - a.id)[0]
    } else {
      // Prendre la session la plus récente
      session = sessions.sort((a, b) => b.id - a.id)[0]
    }

    if (!session) {
      return {
        session: null
      }
    }

    return {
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
      message: error.message || 'Erreur lors de la récupération de la session active'
    })
  }
})
