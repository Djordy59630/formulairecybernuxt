import { AppDataSource } from '../../../db/data-source'
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const userId = getCookie(event, 'userId')

    if (!userId) {
      throw createError({
        statusCode: 401,
        message: 'Non authentifié'
      })
    }

    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID de question manquant'
      })
    }

    const questionRepo = AppDataSource.getRepository('Question')
    const question = await questionRepo.findOne({ where: { id: parseInt(id) } })

    if (!question) {
      throw createError({
        statusCode: 404,
        message: 'Question non trouvée'
      })
    }

    return {
      question: {
        id: question.id,
        question: question.question,
        options: question.options,
        order: question.order
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération de la question'
    })
  }
})
