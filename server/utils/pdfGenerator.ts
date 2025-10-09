import PDFDocument from 'pdfkit'
import { Readable } from 'stream'

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  order: number
}

export async function generatePerduPDF(questions: Question[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40
    })

    const chunks: Buffer[] = []

    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    // PAGE 1: Questions et réponses sur fond noir
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#000000')

    // Titre de la page 1
    doc.fillColor('#FFFFFF')
      .fontSize(24)
      .font('Helvetica-Bold')
      .text('Questions et Réponses', 40, 40, {
        align: 'center',
        width: doc.page.width - 80
      })

    let yPosition = 90

    // Afficher chaque question avec sa bonne réponse
    questions.forEach((q, index) => {
      // Vérifier s'il faut une nouvelle page
      if (yPosition > doc.page.height - 150) {
        doc.addPage()
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#000000')
        yPosition = 40
      }

      // Question
      doc.fillColor('#00BFFF')
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(`${index + 1}. ${q.question}`, 40, yPosition, {
          width: doc.page.width - 80,
          align: 'left'
        })

      yPosition += 30

      // Bonne réponse
      const correctAnswerText = q.options[q.correctAnswer]
      doc.fillColor('#00FF00')
        .fontSize(11)
        .font('Helvetica')
        .text(`✓ ${correctAnswerText}`, 60, yPosition, {
          width: doc.page.width - 100,
          align: 'left'
        })

      yPosition += 35
    })

    // PAGE 2: Message PERDU
    doc.addPage()

    // Fond noir
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#000000')

    // Titre "PERDU" en rouge géant
    doc.fillColor('#FF0000')
      .fontSize(120)
      .font('Helvetica-Bold')
      .text('PERDU', 50, 150, {
        align: 'center',
        width: doc.page.width - 100
      })

    // Message de menace - fichier infecté
    doc.fillColor('#FF0000')
      .fontSize(20)
      .font('Helvetica-Bold')
      .text('⚠️ FICHIER INFECTÉ ⚠️', 50, 300, {
        align: 'center',
        width: doc.page.width - 100
      })

    doc.fillColor('#FFFFFF')
      .fontSize(16)
      .font('Helvetica')
      .text('Ce fichier est maintenant infecté.', 50, 340, {
        align: 'center',
        width: doc.page.width - 100
      })

    doc.fillColor('#FFFFFF')
      .fontSize(16)
      .font('Helvetica-Bold')
      .text('Nous pouvons prendre le contrôle à distance de votre appareil.', 50, 370, {
        align: 'center',
        width: doc.page.width - 100
      })

    // Séparation
    doc.moveTo(100, 420).lineTo(doc.page.width - 100, 420).stroke('#666666')

    // Message motivant
    doc.fillColor('#00FF00')
      .fontSize(18)
      .font('Helvetica')
      .text('Mais n\'oubliez pas :', 50, 450, {
        align: 'center',
        width: doc.page.width - 100
      })

    doc.fillColor('#00FF00')
      .fontSize(22)
      .font('Helvetica-Bold')
      .text('Le meilleur antivirus, c\'est VOUS !', 50, 490, {
        align: 'center',
        width: doc.page.width - 100
      })

    doc.fillColor('#FFFF00')
      .fontSize(14)
      .font('Helvetica-Oblique')
      .text('(Ceci était une simulation pédagogique)', 50, 540, {
        align: 'center',
        width: doc.page.width - 100
      })

    // Footer
    doc.fillColor('#666666')
      .fontSize(12)
      .font('Helvetica')
      .text('Conférence Cybersécurité 2025', 50, doc.page.height - 80, {
        align: 'center',
        width: doc.page.width - 100
      })

    doc.end()
  })
}
