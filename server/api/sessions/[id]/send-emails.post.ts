import { AppDataSource } from '../../../db/data-source'
import { generatePerduPDF } from '../../../utils/pdfGenerator'
import { sendEmailWithPDF } from '../../../utils/emailService'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAuth(event)
    requireAdmin(event)

    const sessionId = parseInt(event.context.params?.id || '0')

    const sessionRepo = AppDataSource.getRepository('Session')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const userRepo = AppDataSource.getRepository('User')
    const questionRepo = AppDataSource.getRepository('Question')

    // Vérifier que la session existe
    const session = await sessionRepo.findOne({
      where: { id: sessionId }
    })

    if (!session) {
      throw createError({
        statusCode: 404,
        message: 'Session non trouvée'
      })
    }

    // Récupérer tous les participants de la session
    const participants = await participantRepo.find({
      where: { sessionId, isActive: true }
    })

    if (participants.length === 0) {
      throw createError({
        statusCode: 400,
        message: 'Aucun participant dans cette session'
      })
    }

    // Récupérer toutes les questions avec leurs réponses
    const questions = await questionRepo.find({
      order: { order: 'ASC' }
    })

    // Générer le PDF une seule fois avec les questions
    console.log('📄 Génération du PDF...')
    const pdfBuffer = await generatePerduPDF(questions)

    // Envoyer l'email à chaque participant
    const results = []
    for (const participant of participants) {
      const participantUser = await userRepo.findOne({
        where: { id: participant.userId }
      })

      if (participantUser && participantUser.email) {
        const result = await sendEmailWithPDF(
          participantUser.email,
          participantUser.name,
          pdfBuffer
        )
        results.push({
          email: participantUser.email,
          name: participantUser.name,
          ...result
        })
      }
    }

    const successCount = results.filter(r => r.success).length
    const failCount = results.filter(r => !r.success).length

    return {
      success: true,
      message: `Emails envoyés avec succès`,
      stats: {
        total: results.length,
        success: successCount,
        failed: failCount
      },
      details: results
    }
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'envoi des emails:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de l\'envoi des emails'
    })
  }
})
