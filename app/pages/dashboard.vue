<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-green-400 font-mono">Dashboard</h1>
          <ClientOnly>
            <p class="text-gray-400">Bienvenue {{ user?.name }}</p>
          </ClientOnly>
        </div>
        <button
          @click="logout()"
          class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          Déconnexion
        </button>
      </div>

      <!-- Rejoindre une session -->
      <div class="bg-gray-800 rounded-lg p-6 border border-green-500 mb-6">
        <h2 class="text-xl font-bold text-white mb-4">Rejoindre une session</h2>
        <form @submit.prevent="joinSession" class="flex gap-4">
          <input
            v-model="sessionCode"
            type="text"
            placeholder="Entrez le code de la session"
            class="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none uppercase"
            maxlength="6"
          />
          <button
            type="submit"
            :disabled="!sessionCode || loading"
            class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Rejoindre
          </button>
        </form>
        <p v-if="error" class="mt-3 text-red-400 text-sm">{{ error }}</p>
      </div>

      <!-- Session active -->
      <div v-if="activeSession" class="bg-gray-800 rounded-lg p-6 border border-blue-500">
        <h2 class="text-xl font-bold text-white mb-4">
          Session: {{ activeSession.name }}
        </h2>

        <div class="mb-6">
          <span
            :class="[
              'inline-block px-4 py-2 rounded-full text-sm font-semibold',
              activeSession.status === 'waiting' ? 'bg-yellow-900 text-yellow-200' :
              activeSession.status === 'active' ? 'bg-green-900 text-green-200' :
              'bg-gray-700 text-gray-300'
            ]"
          >
            {{
              activeSession.status === 'waiting' ? 'En attente' :
              activeSession.status === 'active' ? 'En cours' :
              'Terminée'
            }}
          </span>
        </div>

        <div v-if="activeSession.status === 'waiting'" class="text-gray-400">
          <p>En attente du démarrage par l'administrateur...</p>
        </div>

        <div v-else-if="activeSession.status === 'active'">
          <button
            @click="goToQuiz"
            class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            Accéder au quiz
          </button>
        </div>

        <div v-else-if="activeSession.status === 'finished'">
          <p class="text-gray-400 mb-4">Cette session est terminée.</p>
          <button
            @click="requestCertificate"
            :disabled="certificateLoading"
            class="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors disabled:opacity-50"
          >
            {{ certificateLoading ? 'Envoi...' : 'Recevoir mon certificat par email' }}
          </button>
          <p v-if="certificateMessage" class="mt-3 text-green-400">{{ certificateMessage }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const { user, logout } = useAuth()

const sessionCode = ref('')
const loading = ref(false)
const error = ref('')
const activeSession = ref<any>(null)
const certificateLoading = ref(false)
const certificateMessage = ref('')
let pollingInterval: NodeJS.Timeout | null = null

const pollSessionStatus = async () => {
  try {
    const data = await useApi('/api/sessions/my-active')
    if (data.session) {
      activeSession.value = data.session
    }
  } catch (err) {
    // Silent error, polling continue
  }
}

const startPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
  // Polling toutes les 2 secondes
  pollingInterval = setInterval(pollSessionStatus, 2000)
}

const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
}

const joinSession = async () => {
  try {
    loading.value = true
    error.value = ''

    const data = await useApi('/api/sessions/join', {
      method: 'POST',
      body: { code: sessionCode.value }
    })

    activeSession.value = data.session
    sessionCode.value = ''

    // Démarrer le polling pour les mises à jour
    startPolling()
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de la connexion à la session'
  } finally {
    loading.value = false
  }
}

const goToQuiz = () => {
  navigateTo(`/quiz/${activeSession.value.id}`)
}

const requestCertificate = async () => {
  try {
    certificateLoading.value = true
    certificateMessage.value = ''

    const data = await useApi('/api/certificate/generate', {
      method: 'POST',
      body: { sessionId: activeSession.value.id }
    })

    certificateMessage.value = `${data.message} (Score: ${data.score})`
  } catch (err: any) {
    certificateMessage.value = err.data?.message || 'Erreur lors de la génération du certificat'
  } finally {
    certificateLoading.value = false
  }
}

onMounted(async () => {
  // Vérifier l'utilisateur
  if (!user.value) {
    navigateTo('/')
    return
  }

  // Vérifier s'il y a une session active au chargement
  await pollSessionStatus()

  // Si une session active existe, démarrer le polling
  if (activeSession.value) {
    startPolling()
  }

  // Récupérer le code de session depuis l'URL de redirection
  const route = useRoute()
  const redirectParam = route.query.redirect as string

  if (redirectParam && redirectParam.startsWith('/join/')) {
    const code = redirectParam.split('/join/')[1]
    if (code) {
      sessionCode.value = code.toUpperCase()
      // Auto-rejoindre la session
      await joinSession()
    }
  }
})

onUnmounted(() => {
  // Arrêter le polling
  stopPolling()
})
</script>
