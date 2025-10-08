export default defineNuxtPlugin(async () => {
  const { fetchUser } = useAuth()

  // Charger l'utilisateur depuis le token localStorage au démarrage
  if (process.client) {
    await fetchUser()
  }
})
