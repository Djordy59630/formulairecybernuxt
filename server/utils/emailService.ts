import nodemailer from 'nodemailer'

// Configuration du transporteur email
// IMPORTANT: Configurez vos identifiants SMTP dans les variables d'environnement
const transportConfig: any = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true pour 465, false pour autres ports
}

// N'ajouter l'authentification que si les identifiants sont fournis
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transportConfig.auth = {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
}

const transporter = nodemailer.createTransport(transportConfig)

export async function sendEmailWithPDF(
  to: string,
  participantName: string,
  pdfBuffer: Buffer
) {
  try {
    const info = await transporter.sendMail({
      from: `"Cyber Quiz" <${process.env.SMTP_USER || 'noreply@cyberquiz.com'}>`,
      to: to,
      subject: '🎯 Merci d\'avoir participé au Cyber Quiz !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 32px;">&lt;CYBER QUIZ/&gt;</h1>
          </div>

          <div style="background: #f7f7f7; padding: 40px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333;">Bonjour ${participantName} ! 👋</h2>

            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Merci d'avoir participé à notre quiz de cybersécurité ! Nous espérons que cette expérience vous a été enrichissante.
            </p>

            <div style="background: #fff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0;">
              <p style="color: #333; margin: 0; font-size: 18px; font-weight: bold;">
                💡 Rappelez-vous :
              </p>
              <p style="color: #667eea; margin: 10px 0 0 0; font-size: 20px; font-weight: bold;">
                Le meilleur antivirus, c'est VOUS-MÊME !
              </p>
            </div>

            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              Vous trouverez en pièce jointe un petit souvenir de votre participation. 😉
            </p>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">

            <p style="color: #999; font-size: 14px; text-align: center;">
              Conférence Cybersécurité 2025<br>
              <span style="font-family: monospace;">&lt;/&gt;</span>
            </p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: 'Resultat_Quiz.pdf',
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ]
    })

    console.log('✅ Email envoyé à:', to)
    return { success: true, messageId: info.messageId }
  } catch (error: any) {
    console.error('❌ Erreur envoi email à', to, ':', error)
    return { success: false, error: error?.message || 'Erreur inconnue' }
  }
}
