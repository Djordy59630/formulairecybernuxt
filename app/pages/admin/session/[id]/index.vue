<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-6">
    <div class="max-w-6xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <button
            @click="$router.back()"
            class="text-gray-400 hover:text-white mb-2"
          >
            ← Retour
          </button>
          <h1 class="text-3xl font-bold text-green-400 font-mono">{{ session?.name }}</h1>
          <p class="text-gray-400">Code: <span class="text-green-400 font-mono">{{ session?.code }}</span></p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Contrôles de la session -->
        <div class="lg:col-span-1 space-y-6">
          <!-- Status -->
          <div class="bg-gray-800 rounded-lg p-6 border border-blue-500">
            <h3 class="text-lg font-bold text-white mb-4">Status de la session</h3>
            <div class="space-y-3">
              <button
                v-if="session?.status === 'waiting'"
                @click="updateSessionStatus('active')"
                class="w-full px-4 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
              >
                Démarrer la session
              </button>
              <button
                v-if="session?.status === 'active'"
                @click="updateSessionStatus('finished')"
                class="w-full px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded transition-colors"
              >
                Terminer la session
              </button>
            </div>
          </div>

          <!-- Envoyer emails -->
          <div class="bg-gray-800 rounded-lg p-6 border border-purple-500">
            <h3 class="text-lg font-bold text-white mb-4">📧 Envoyer les résultats</h3>
            <button
              @click="sendEmails"
              :disabled="sendingEmails"
              class="w-full px-4 py-3 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ sendingEmails ? 'Envoi en cours...' : '📨 Envoyer PDF à tous les participants' }}
            </button>
            <p class="text-xs text-gray-400 mt-2">
              Envoie un email avec le PDF "Perdu" à tous les participants
            </p>
          </div>

          <!-- Navigation des questions -->
          <div class="bg-gray-800 rounded-lg p-6 border border-green-500">
            <h3 class="text-lg font-bold text-white mb-4">Questions</h3>
            <div class="space-y-2">
              <button
                v-for="(q, index) in questions"
                :key="q.id"
                @click="setCurrentQuestion(index)"
                :class="[
                  'w-full px-4 py-2 rounded text-left transition-colors',
                  currentQuestionIndex === index
                    ? 'bg-green-500 text-gray-900 font-bold'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                ]"
              >
                Question {{ index + 1 }}
              </button>
            </div>
          </div>

          <!-- Participants -->
          <div class="bg-gray-800 rounded-lg p-6 border border-purple-500">
            <h3 class="text-lg font-bold text-white mb-4">
              Participants ({{ participants?.length || 0 }})
            </h3>
            <div class="space-y-2 max-h-60 overflow-y-auto">
              <div
                v-for="participant in participants"
                :key="participant.id"
                class="px-3 py-2 bg-gray-700 rounded text-white text-sm"
              >
                {{ participant.user.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Affichage de la question actuelle -->
        <div class="lg:col-span-2">
          <div v-if="currentQuestion" class="bg-gray-800 rounded-lg p-8 border border-green-500">
            <div class="mb-6">
              <span class="text-green-400 font-mono text-sm">
                Question {{ currentQuestionIndex + 1 }} / {{ questions.length }}
              </span>
            </div>

            <h2 class="text-3xl font-bold text-white mb-8">
              {{ currentQuestion.question }}
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="(option, index) in currentQuestion.options"
                :key="index"
                :class="[
                  'p-6 rounded-lg border-4 transition-all',
                  getOptionColor(index)
                ]"
              >
                <div class="flex items-center">
                  <span class="text-2xl font-bold mr-4">
                    {{ String.fromCharCode(65 + index) }}
                  </span>
                  <span class="text-white text-lg font-semibold">{{ option }}</span>
                </div>
              </div>
            </div>

            <div class="mt-8 flex gap-4">
              <button
                v-if="currentQuestionIndex > 0"
                @click="previousQuestion"
                class="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded transition-colors"
              >
                ← Précédent
              </button>
              <button
                @click="openFullscreen"
                class="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors"
              >
                🖥️ Plein écran
              </button>
              <button
                v-if="currentQuestionIndex < questions.length - 1"
                @click="nextQuestion"
                class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors ml-auto"
              >
                Suivant →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'admin'
})

const route = useRoute()
const sessionId = computed(() => parseInt(route.params.id as string))

const session = ref<any>(null)
const participants = ref<any[]>([])
const questions = ref<any[]>([])
const currentQuestionIndex = ref(0)

const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value]
})

const fetchSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session
    participants.value = data.participants
    currentQuestionIndex.value = session.value.currentQuestion
  } catch (err) {
    console.error('Erreur lors de la récupération de la session:', err)
  }
}

const fetchQuestions = async () => {
  try {
    const data = await useApi('/api/questions')
    questions.value = data.questions
  } catch (err) {
    console.error('Erreur lors de la récupération des questions:', err)
  }
}

const updateSessionStatus = async (status: string) => {
  try {
    await useApi(`/api/sessions/${sessionId.value}/update`, {
      method: 'POST',
      body: { status }
    })
    await fetchSession()
  } catch (err) {
    console.error('Erreur lors de la mise à jour du status:', err)
  }
}

const setCurrentQuestion = async (index: number) => {
  currentQuestionIndex.value = index
  try {
    await useApi(`/api/sessions/${sessionId.value}/update`, {
      method: 'POST',
      body: { currentQuestion: index }
    })
  } catch (err) {
    console.error('Erreur lors du changement de question:', err)
  }
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    setCurrentQuestion(currentQuestionIndex.value + 1)
  }
}

const sendingEmails = ref(false)

const sendEmails = async () => {
  if (!confirm('Êtes-vous sûr de vouloir envoyer le PDF à tous les participants ?')) {
    return
  }

  try {
    sendingEmails.value = true
    const response = await useApi(`/api/sessions/${sessionId.value}/send-emails`, {
      method: 'POST'
    })

    alert(`✅ Emails envoyés avec succès !\n${response.stats.success}/${response.stats.total} emails envoyés`)
  } catch (err: any) {
    alert(`❌ Erreur lors de l'envoi des emails: ${err.message || err}`)
    console.error('Erreur lors de l\'envoi des emails:', err)
  } finally {
    sendingEmails.value = false
  }
}

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    setCurrentQuestion(currentQuestionIndex.value - 1)
  }
}

const openFullscreen = () => {
  navigateTo(`/admin/session/${sessionId.value}/fullscreen`)
}

const getOptionColor = (index: number) => {
  const colors = [
    'bg-red-600 border-red-400 text-white',
    'bg-blue-600 border-blue-400 text-white',
    'bg-yellow-600 border-yellow-400 text-white',
    'bg-green-600 border-green-400 text-white'
  ]
  return colors[index] || colors[0]
}

let intervalId: NodeJS.Timeout | null = null

onMounted(async () => {
  await Promise.all([fetchSession(), fetchQuestions()])

  // Rafraîchir les participants toutes les 5 secondes
  intervalId = setInterval(fetchSession, 5000)
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>
