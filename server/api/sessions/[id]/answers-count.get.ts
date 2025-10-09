import { AppDataSource } from '../../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAdmin(event)
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID de session manquant'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const answerRepo = AppDataSource.getRepository('Answer')
    const questionRepo = AppDataSource.getRepository('Question')

    const session = await sessionRepo.findOne({ where: { id: parseInt(id) } })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    if (session.adminId !== user.id) {
      throw createError({
        statusCode: 403,
        message: 'Vous n\'êtes pas l\'administrateur de cette session'
      })
    }

    // Récupérer tous les participants
    const participants = await participantRepo.find({
      where: { sessionId: parseInt(id), isActive: true }
    })

    const totalParticipants = participants.length

    // Récupérer toutes les questions
    const questions = await questionRepo.find({
      order: { id: 'ASC' }
    })

    const currentQuestion = questions[session.currentQuestion]

    if (!currentQuestion) {
      return {
        totalParticipants,
        answeredCount: 0
      }
    }

    // Récupérer les IDs des participants
    const participantIds = participants.map(p => p.id)

    // Compter combien ont répondu à la question actuelle
    let answeredCount = 0
    if (participantIds.length > 0) {
      const answers = await answerRepo
        .createQueryBuilder('answer')
        .where('answer.questionId = :questionId', { questionId: currentQuestion.id })
        .andWhere('answer.sessionParticipantId IN (:...participantIds)', { participantIds })
        .getCount()

      answeredCount = answers
    }

    return {
      totalParticipants,
      answeredCount
    }
  } catch (error: any) {
    console.error('[answers-count] Error:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération du nombre de réponses'
    })
  }
})
