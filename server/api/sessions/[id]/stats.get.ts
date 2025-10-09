import { AppDataSource } from '../../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)
    requireAdmin(event)

    const sessionId = parseInt(event.context.params?.id || '0')

    const sessionRepo = AppDataSource.getRepository('Session')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const answerRepo = AppDataSource.getRepository('Answer')
    const questionRepo = AppDataSource.getRepository('Question')

    const session = await sessionRepo.findOne({
      where: { id: sessionId }
    })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    // Récupérer la question actuelle
    const allQuestions = await questionRepo.find({ order: { order: 'ASC' } })
    const currentQuestion = allQuestions[session.currentQuestion]

    if (!currentQuestion) {
      return {
        stats: null
      }
    }

    // Récupérer tous les participants
    const participants = await participantRepo.find({
      where: { sessionId, isActive: true }
    })

    const participantIds = participants.map(p => p.id)

    // Récupérer toutes les réponses pour cette question
    let answers = []
    if (participantIds.length > 0) {
      answers = await answerRepo
        .createQueryBuilder('answer')
        .where('answer.questionId = :questionId', { questionId: currentQuestion.id })
        .andWhere('answer.sessionParticipantId IN (:...participantIds)', { participantIds })
        .getMany()
    }

    // Calculer les stats par option
    const optionStats = currentQuestion.options.map((_: string, index: number) => {
      const count = answers.filter(a => a.selectedAnswer === index).length
      const percentage = participants.length > 0 ? Math.round((count / participants.length) * 100) : 0
      return {
        option: index,
        count,
        percentage
      }
    })

    // Stats globales
    const correctCount = answers.filter(a => a.isCorrect).length
    const incorrectCount = answers.length - correctCount

    return {
      stats: {
        totalParticipants: participants.length,
        answeredCount: answers.length,
        correctAnswer: currentQuestion.correctAnswer,
        correctCount,
        incorrectCount,
        successRate: participants.length > 0 ? Math.round((correctCount / participants.length) * 100) : 0,
        optionStats,
        question: currentQuestion
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération des stats'
    })
  }
})
