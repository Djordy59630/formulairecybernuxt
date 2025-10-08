import { AppDataSource, QuestionEntity } from '../db/data-source'
import { cyberSecurityQuestions } from '../data/questions'

export default defineNitroPlugin(async (nitroApp) => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize()
      console.log('✅ Base de données connectée avec succès')

      // Initialiser les questions si la table est vide
      const questionRepo = AppDataSource.getRepository('Question')
      const count = await questionRepo.count()

      if (count === 0) {
        console.log('📝 Ajout des 20 questions de cybersécurité...')
        await questionRepo.save(cyberSecurityQuestions)
        console.log('✅ Questions ajoutées avec succès')
      }
    }
  } catch (error) {
    console.error('❌ Erreur de connexion à la base de données:', error)
  }
})
