export default defineEventHandler(async (event) => {
  deleteCookie(event, 'userId')
  deleteCookie(event, 'userRole')

  return {
    success: true,
    message: 'Déconnexion réussie'
  }
})
