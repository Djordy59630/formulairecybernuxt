import { AppDataSource } from '../../db/data-source'
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)

    const questionRepo = AppDataSource.getRepository('Question')
    const questions = await questionRepo.find({ order: { order: 'ASC' } })

    return {
      questions: questions.map(q => ({
        id: q.id,
        question: q.question,
        options: q.options,
        order: q.order
        // Ne pas renvoyer la bonne réponse aux clients
      }))
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération des questions'
    })
  }
})
