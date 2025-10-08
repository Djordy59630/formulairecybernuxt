import { AppDataSource } from '../../../db/data-source'
// Removed entity import
import QRCode from 'qrcode'

export default defineEventHandler(async (event) => {
  try {
    const user = requireAdmin(event)

    const id = getRouterParam(event, 'id')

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

    // Générer l'URL pour rejoindre la session
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001'
    const joinUrl = `${baseUrl}/join/${session.code}`

    // Générer le QR code en base64
    const qrCodeDataUrl = await QRCode.toDataURL(joinUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })

    return {
      qrCode: qrCodeDataUrl,
      joinUrl,
      code: session.code
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Erreur lors de la génération du QR code'
    })
  }
})
