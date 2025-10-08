<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-green-400 font-mono mb-2">
          CYBER QUIZ
        </h1>
        <p class="text-gray-400">Rejoindre la session</p>
      </div>

      <div class="bg-gray-800 rounded-lg p-8 border border-green-500 text-center">
        <div v-if="loading" class="mb-4">
          <svg class="animate-spin h-12 w-12 mx-auto text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>

        <h2 class="text-2xl font-bold text-white mb-4">
          Code: <span class="text-green-400">{{ route.params.code }}</span>
        </h2>

        <p v-if="!user" class="text-gray-400 mb-6">
          Vous devez vous connecter pour rejoindre cette session
        </p>

        <p v-else-if="error" class="text-red-400 mb-6">
          {{ error }}
        </p>

        <p v-else-if="success" class="text-green-400 mb-6">
          Vous avez rejoint la session avec succès !
        </p>

        <div class="space-y-3">
          <button
            v-if="!user"
            @click="goToRegister"
            class="w-full py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            S'inscrire / Se connecter
          </button>

          <button
            v-else-if="success"
            @click="goToDashboard"
            class="w-full py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            Accéder au dashboard
          </button>

          <button
            v-else-if="error"
            @click="retry"
            class="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { user, fetchUser } = useAuth()

const loading = ref(true)
const error = ref('')
const success = ref(false)

const joinSession = async () => {
  try {
    loading.value = true
    error.value = ''

    const data = await useApi('/api/sessions/join', {
      method: 'POST',
      body: { code: route.params.code }
    })

    success.value = true
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de la connexion à la session'
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  navigateTo(`/?redirect=/join/${route.params.code}`)
}

const goToDashboard = () => {
  navigateTo('/dashboard')
}

const retry = () => {
  joinSession()
}

onMounted(async () => {
  await fetchUser()

  if (user.value) {
    await joinSession()
  } else {
    loading.value = false
  }
})
</script>
