import PDFDocument from 'pdfkit'
import { Readable } from 'stream'

export async function generatePerduPDF(): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50
    })

    const chunks: Buffer[] = []

    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    // Fond noir
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#000000')

    // Titre "PERDU" en rouge géant
    doc.fillColor('#FF0000')
      .fontSize(120)
      .font('Helvetica-Bold')
      .text('PERDU', 50, 200, {
        align: 'center',
        width: doc.page.width - 100
      })

    // Sous-titre
    doc.fillColor('#FFFFFF')
      .fontSize(24)
      .font('Helvetica')
      .text('Vous avez échoué au quiz de cybersécurité', 50, 350, {
        align: 'center',
        width: doc.page.width - 100
      })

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
