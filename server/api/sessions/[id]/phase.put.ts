import { AppDataSource } from '../../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)
    requireAdmin(event)

    const sessionId = parseInt(event.context.params?.id || '0')
    const body = await readBody(event)
    const { phase } = body

    if (!['answer', 'results', 'conclusion'].includes(phase)) {
      throw createError({
        statusCode: 400,
        message: 'Phase invalide'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')

    const session = await sessionRepo.findOne({
      where: { id: sessionId }
    })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    await sessionRepo.update(sessionId, {
      questionPhase: phase
    })

    return {
      success: true,
      phase
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors du changement de phase'
    })
  }
})
