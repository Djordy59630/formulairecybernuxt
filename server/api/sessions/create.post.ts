import { AppDataSource } from '../../db/data-source'
// Removed entity import
// Removed entity import

function generateSessionCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export default defineEventHandler(async (event) => {
  try {
    const user = requireAdmin(event)

    const body = await readBody(event)
    const { name } = body

    if (!name) {
      throw createError({
        statusCode: 400,
        message: 'Le nom de la session est requis'
      })
    }

    const sessionRepo = AppDataSource.getRepository('Session')

    // Générer un code unique
    let code = generateSessionCode()
    let existing = await sessionRepo.findOne({ where: { code } })
    while (existing) {
      code = generateSessionCode()
      existing = await sessionRepo.findOne({ where: { code } })
    }

    const session = sessionRepo.create({
      name,
      code,
      adminId: user.id,
      status: 'waiting',
      currentQuestion: 0
    })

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
      message: error.message || 'Erreur lors de la création de la session'
    })
  }
})
