import { AppDataSource } from '../../db/data-source'
// Removed entity import
// Removed entity import
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)

    const body = await readBody(event)
    const { questionId, sessionId, selectedAnswer } = body

    if (questionId === undefined || sessionId === undefined || selectedAnswer === undefined) {
      throw createError({
        statusCode: 400,
        message: 'Données manquantes'
      })
    }

    const answerRepo = AppDataSource.getRepository('Answer')
    const questionRepo = AppDataSource.getRepository('Question')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')

    // Vérifier que l'utilisateur participe à cette session
    const participant = await participantRepo.findOne({
      where: {
        userId: user.id,
        sessionId: sessionId
      }
    })

    if (!participant) {
      throw createError({
        statusCode: 403,
        message: 'Vous ne participez pas à cette session'
      })
    }

    // Vérifier si l'utilisateur a déjà répondu à cette question dans cette session
    const existingAnswer = await answerRepo.findOne({
      where: {
        userId: user.id,
        questionId: questionId,
        sessionParticipantId: participant.id
      }
    })

    if (existingAnswer) {
      throw createError({
        statusCode: 409,
        message: 'Vous avez déjà répondu à cette question'
      })
    }

    // Récupérer la question pour vérifier la réponse
    const question = await questionRepo.findOne({ where: { id: questionId } })

    if (!question) {
      throw createError({
        statusCode: 404,
        message: 'Question non trouvée'
      })
    }

    const isCorrect = question.correctAnswer === selectedAnswer

    const answer = answerRepo.create({
      userId: user.id,
      questionId,
      sessionParticipantId: participant.id,
      selectedAnswer,
      isCorrect
    })

    await answerRepo.save(answer)

    return {
      success: true,
      isCorrect,
      message: isCorrect ? 'Bonne réponse !' : 'Mauvaise réponse'
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de l\'envoi de la réponse'
    })
  }
})
