export default defineNuxtRouteMiddleware(async (to, from) => {
  // Skip SSR - le middleware ne s'exécute que côté client
  if (process.server) {
    return
  }

  // Vérifier d'abord si un token existe
  if (!localStorage.getItem('token')) {
    return navigateTo('/')
  }

  const { user, fetchUser } = useAuth()

  if (!user.value) {
    await fetchUser()
  }

  if (!user.value) {
    return navigateTo('/')
  }

  if (user.value.role !== 'admin') {
    return navigateTo('/dashboard')
  }
})
