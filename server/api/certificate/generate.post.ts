import { AppDataSource } from '../../db/data-source'
// Removed entity import
// Removed entity import
// Removed entity import
import PDFDocument from 'pdfkit'
import nodemailer from 'nodemailer'

async function generateCertificatePDF(userName: string, score: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape' })
      const chunks: Buffer[] = []

      doc.on('data', (chunk) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      // Arrière-plan
      doc.rect(0, 0, 842, 595).fill('#1a1a2e')

      // Bordure
      doc.rect(30, 30, 782, 535).stroke('#00ff00')
      doc.rect(35, 35, 772, 525).stroke('#00ff00')

      // Titre
      doc.fontSize(48)
        .fillColor('#00ff00')
        .font('Helvetica-Bold')
        .text('CERTIFICAT DE HACKER', 50, 100, { align: 'center' })

      // Ligne verte
      doc.moveTo(200, 170)
        .lineTo(642, 170)
        .stroke('#00ff00')

      // Texte principal
      doc.fontSize(24)
        .fillColor('#ffffff')
        .font('Helvetica')
        .text('Ce certificat atteste que', 50, 220, { align: 'center' })

      doc.fontSize(36)
        .fillColor('#00ff00')
        .font('Helvetica-Bold')
        .text(userName, 50, 270, { align: 'center' })

      doc.fontSize(20)
        .fillColor('#ffffff')
        .font('Helvetica')
        .text('a démontré des compétences exceptionnelles', 50, 330, { align: 'center' })

      doc.text('en matière de cybersécurité', 50, 360, { align: 'center' })

      // Score
      doc.fontSize(28)
        .fillColor('#00ff00')
        .font('Helvetica-Bold')
        .text(`Score: ${score}/20`, 50, 420, { align: 'center' })

      // Date
      const date = new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      doc.fontSize(14)
        .fillColor('#888888')
        .font('Helvetica')
        .text(`Délivré le ${date}`, 50, 500, { align: 'center' })

      // Style hacker
      doc.fontSize(10)
        .fillColor('#00ff00')
        .font('Courier')
        .text('>>> ACCESS GRANTED <<<', 50, 540, { align: 'center' })

      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}

export default defineEventHandler(async (event) => {
  try {
    const authUser = requireAuth(event)

    const body = await readBody(event)
    const { sessionId } = body

    if (!sessionId) {
      throw createError({
        statusCode: 400,
        message: 'ID de session manquant'
      })
    }

    const userRepo = AppDataSource.getRepository('User')
    const participantRepo = AppDataSource.getRepository('SessionParticipant')
    const answerRepo = AppDataSource.getRepository('Answer')

    const user = await userRepo.findOne({ where: { id: authUser.id } })

    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Utilisateur non trouvé'
      })
    }

    // Vérifier la participation
    const participant = await participantRepo.findOne({
      where: {
        userId: authUser.id,
        sessionId: sessionId
      }
    })

    if (!participant) {
      throw createError({
        statusCode: 403,
        message: 'Vous ne participez pas à cette session'
      })
    }

    // Calculer le score
    const answers = await answerRepo.find({
      where: {
        sessionParticipantId: participant.id
      }
    })

    const correctAnswers = answers.filter(a => a.isCorrect).length

    // Générer le PDF
    const pdfBuffer = await generateCertificatePDF(user.name, correctAnswers)

    // Configuration du service email
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })

    // Envoyer l'email
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@cyberquiz.com',
      to: user.email,
      subject: 'Votre Certificat de Hacker - Quiz Cybersécurité',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #00ff00; background: #1a1a2e; padding: 20px; text-align: center;">
            Félicitations ${user.name} !
          </h1>
          <div style="padding: 20px; background: #f5f5f5;">
            <h2>Vous êtes maintenant un Hacker certifié !</h2>
            <p>Vous avez terminé le quiz de cybersécurité avec un score de <strong>${correctAnswers}/20</strong>.</p>
            <p>Votre certificat est joint à cet email en PDF.</p>
            <p style="margin-top: 30px; color: #666;">
              Merci d'avoir participé à cette conférence sur la cybersécurité.
            </p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: 'certificat_hacker.pdf',
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ]
    })

    return {
      success: true,
      message: 'Certificat envoyé par email avec succès',
      score: `${correctAnswers}/20`
    }
  } catch (error: any) {
    console.error('Erreur:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la génération du certificat'
    })
  }
})
