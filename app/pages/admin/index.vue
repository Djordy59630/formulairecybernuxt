<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
    <div class="max-w-6xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-green-400 font-mono">Panel Admin</h1>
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

      <!-- Créer une session -->
      <div class="bg-gray-800 rounded-lg p-6 border border-green-500 mb-6">
        <h2 class="text-xl font-bold text-white mb-4">Créer une nouvelle session</h2>
        <form @submit.prevent="createSession" class="flex gap-4">
          <input
            v-model="newSessionName"
            type="text"
            placeholder="Nom de la session"
            required
            class="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
          />
          <button
            type="submit"
            :disabled="loading"
            class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors disabled:opacity-50"
          >
            {{ loading ? 'Création...' : 'Créer' }}
          </button>
        </form>
        <p v-if="error" class="mt-3 text-red-400 text-sm">{{ error }}</p>
      </div>

      <!-- Sessions actives -->
      <div class="grid gap-6 md:grid-cols-2">
        <div
          v-for="session in sessions"
          :key="session.id"
          class="bg-gray-800 rounded-lg p-6 border border-blue-500"
        >
          <h3 class="text-xl font-bold text-white mb-2">{{ session.name }}</h3>
          <p class="text-gray-400 text-sm mb-4">Code: <span class="text-green-400 font-mono text-lg">{{ session.code }}</span></p>

          <div class="mb-4">
            <span
              :class="[
                'inline-block px-4 py-2 rounded-full text-sm font-semibold',
                session.status === 'waiting' ? 'bg-yellow-900 text-yellow-200' :
                session.status === 'active' ? 'bg-green-900 text-green-200' :
                'bg-gray-700 text-gray-300'
              ]"
            >
              {{
                session.status === 'waiting' ? 'En attente' :
                session.status === 'active' ? 'En cours' :
                'Terminée'
              }}
            </span>
          </div>

          <div class="flex gap-2">
            <button
              @click="viewSession(session.id)"
              class="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
            >
              Gérer
            </button>
            <button
              @click="viewQRCode(session.id)"
              class="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded transition-colors"
            >
              QR Code
            </button>
          </div>
        </div>
      </div>

      <!-- Modal QR Code -->
      <div
        v-if="showQRModal"
        class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
        @click="showQRModal = false"
      >
        <div class="bg-gray-800 rounded-lg p-8 max-w-md w-full" @click.stop>
          <h3 class="text-2xl font-bold text-white mb-4">QR Code de la session</h3>
          <div v-if="qrCodeData" class="bg-white p-4 rounded-lg mb-4">
            <img :src="qrCodeData" alt="QR Code" class="w-full" />
          </div>
          <p class="text-gray-400 text-center mb-2">Code de session:</p>
          <p class="text-green-400 text-center text-3xl font-mono font-bold mb-4">
            {{ qrSessionCode }}
          </p>
          <button
            @click="showQRModal = false"
            class="w-full px-4 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'admin'
})

const { user, logout } = useAuth()

const newSessionName = ref('')
const loading = ref(false)
const error = ref('')
const sessions = ref<any[]>([])
const showQRModal = ref(false)
const qrCodeData = ref('')
const qrSessionCode = ref('')

const createSession = async () => {
  try {
    loading.value = true
    error.value = ''

    const data = await useApi('/api/sessions/create', {
      method: 'POST',
      body: { name: newSessionName.value }
    })

    sessions.value.unshift(data.session)
    newSessionName.value = ''
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de la création de la session'
  } finally {
    loading.value = false
  }
}

const viewSession = (sessionId: number) => {
  navigateTo(`/admin/session/${sessionId}`)
}

const viewQRCode = async (sessionId: number) => {
  try {
    const data = await useApi(`/api/sessions/${sessionId}/qrcode`)
    qrCodeData.value = data.qrCode
    qrSessionCode.value = data.code
    showQRModal.value = true
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de la génération du QR code'
  }
}

const loadSessions = async () => {
  try {
    const data = await useApi('/api/sessions')
    sessions.value = data.sessions
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors du chargement des sessions'
  }
}

onMounted(() => {
  if (!user.value) {
    navigateTo('/')
  }
  loadSessions()
})
</script>
