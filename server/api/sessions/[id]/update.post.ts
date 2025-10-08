import { AppDataSource } from '../../../db/data-source'
// Removed entity import

export default defineEventHandler(async (event) => {
  try {
    const user = requireAdmin(event)

    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const { status, currentQuestion } = body

    if (!id) {
      throw createError({
        statusCode: 400,
        message: 'ID de session manquant'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')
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

    if (status !== undefined) {
      session.status = status
    }

    if (currentQuestion !== undefined) {
      session.currentQuestion = currentQuestion
    }

    await sessionRepo.save(session)

    return {
      success: true,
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
      message: error.message || 'Erreur lors de la mise à jour de la session'
    })
  }
})
