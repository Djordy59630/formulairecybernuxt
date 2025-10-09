import { AppDataSource } from '../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)
    const body = await readBody(event)
    const { questionId, sessionId } = body

    if (!questionId || !sessionId) {
      throw createError({
        statusCode: 400,
        message: 'questionId et sessionId requis'
      })
    }

    const answerRepo = AppDataSource.getRepository('Answer')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')

    // Récupérer le participant
    const participant = await participantRepo.findOne({
      where: {
        userId: user.id,
        sessionId: parseInt(sessionId)
      }
    })

    if (!participant) {
      return {
        hasAnswered: false,
        isCorrect: false
      }
    }

    // Vérifier si l'utilisateur a déjà répondu à cette question
    const existingAnswer = await answerRepo.findOne({
      where: {
        userId: user.id,
        questionId,
        sessionParticipantId: participant.id
      }
    })

    return {
      hasAnswered: !!existingAnswer,
      isCorrect: existingAnswer?.isCorrect || false
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la vérification de la réponse'
    })
  }
})
