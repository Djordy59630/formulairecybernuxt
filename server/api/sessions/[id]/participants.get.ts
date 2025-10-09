import { AppDataSource } from '../../../db/data-source'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)
    requireAdmin(event)

    const sessionId = parseInt(event.context.params?.id || '0')

    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const userRepo = AppDataSource.getRepository('User')

    // Récupérer tous les participants de la session
    const participants = await participantRepo.find({
      where: { sessionId, isActive: true }
    })

    // Récupérer les informations des utilisateurs avec les mots de passe
    const participantsWithDetails = await Promise.all(
      participants.map(async (participant: any) => {
        const participantUser = await userRepo.findOne({
          where: { id: participant.userId }
        })

        if (participantUser) {
          return {
            id: participantUser.id,
            name: participantUser.name,
            email: participantUser.email,
            password: participantUser.password // Mot de passe hashé
          }
        }
        return null
      })
    )

    // Filtrer les participants null
    const validParticipants = participantsWithDetails.filter(p => p !== null)

    return {
      success: true,
      participants: validParticipants
    }
  } catch (error: any) {
    console.error('❌ Erreur lors de la récupération des participants:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la récupération des participants'
    })
  }
})
