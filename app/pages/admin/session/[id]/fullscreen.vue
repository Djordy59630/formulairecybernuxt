<template>
  <div class="h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col">
    <div v-if="currentQuestion" class="h-full flex flex-col overflow-hidden">
      <!-- Header compact avec contrôles -->
      <div class="flex justify-between items-center p-3 bg-gray-900 bg-opacity-80 flex-shrink-0">
        <button
          @click="exitFullscreen"
          class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          ✕ Quitter
        </button>
        <div class="flex items-center gap-6">
          <span class="text-green-400 font-mono text-lg">
            Question {{ currentQuestionIndex + 1 }} / {{ questions.length }}
          </span>
          <span class="text-blue-400 font-mono text-lg">
            📊 {{ answersCount.answeredCount }} / {{ answersCount.totalParticipants }} réponses
          </span>
        </div>
        <div class="flex gap-2">
          <!-- Navigation selon la phase -->
          <button
            v-if="currentPhase === 'answer'"
            @click="setPhase('results')"
            class="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors"
          >
            📊 Voir les résultats
          </button>
          <button
            v-else-if="currentPhase === 'results' && currentQuestionIndex < questions.length - 1"
            @click="nextQuestion"
            class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            ➡️ Question suivante
          </button>
          <button
            v-else-if="currentPhase === 'results' && currentQuestionIndex === questions.length - 1"
            @click="showFinalPage"
            class="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded transition-colors"
          >
            🏆 Afficher les résultats finaux
          </button>
        </div>
      </div>

      <!-- PHASE 1: Answer -->
      <div v-if="currentPhase === 'answer'" class="flex-1 flex flex-col p-4 overflow-hidden">
        <!-- Question -->
        <div class="mb-4 flex-shrink-0">
          <h1 class="text-4xl md:text-5xl font-bold text-white text-center">
            {{ currentQuestion.question }}
          </h1>
        </div>

        <!-- Grid de réponses fullscreen -->
        <div class="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            :class="[
              'rounded-3xl border-8 flex items-center justify-center p-4 transition-all relative',
              getOptionColor(index)
            ]"
          >
            <!-- Lettre en haut à gauche -->
            <div class="absolute top-4 left-4 text-5xl font-black">
              {{ String.fromCharCode(65 + index) }}
            </div>

            <div class="text-center">
              <div class="text-6xl font-bold leading-tight">
                {{ option }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PHASE 2: Results -->
      <div v-else-if="currentPhase === 'results' && stats" class="flex-1 flex flex-col p-4 overflow-hidden">
        <!-- Question -->
        <div class="mb-4 flex-shrink-0">
          <h1 class="text-3xl md:text-4xl font-bold text-white text-center">
            {{ currentQuestion.question }}
          </h1>
        </div>

        <!-- Grid de réponses avec stats -->
        <div class="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            :class="[
              'rounded-3xl border-8 flex flex-col items-center justify-center p-4 transition-all relative overflow-hidden',
              index === stats.correctAnswer ? getOptionColor(index) : 'bg-gray-600 border-gray-400 text-gray-300'
            ]"
          >
            <!-- Barre de progression (uniquement sur les mauvaises réponses) -->
            <div
              v-if="index !== stats.correctAnswer"
              class="absolute bottom-0 left-0 right-0 bg-white bg-opacity-30 transition-all duration-1000"
              :style="{ height: `${getOptionStat(index).percentage}%` }"
            ></div>

            <!-- Lettre en haut à gauche -->
            <div class="absolute top-4 left-4 text-5xl font-black z-10">
              {{ String.fromCharCode(65 + index) }}
            </div>

            <!-- Nombre de réponses en bas à droite -->
            <div class="absolute bottom-4 right-4 text-3xl font-bold z-10">
              {{ getOptionStat(index).count }}
            </div>

            <div class="text-center relative z-10">
              <div class="text-5xl font-bold leading-tight">
                {{ option }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PHASE 3: Page finale - Liste complète des participants -->
      <div v-else-if="currentPhase === 'finished'" class="flex-1 flex flex-col p-4 overflow-auto">
        <!-- En-tête de la page finale -->
        <div class="text-center mb-4">
          <h1 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 mb-2">
            🎉 Quiz Terminé ! 🎉
          </h1>
          <p class="text-lg text-white font-semibold">
            Merci à tous les participants !
          </p>
        </div>

        <!-- Liste des participants en format compact -->
        <div class="max-w-7xl mx-auto w-full">
          <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 shadow-2xl border-2 border-purple-500">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-2xl font-bold text-white flex items-center gap-2 flex-1">
                <span>📋</span>
                <span>Liste des Participants</span>
              </h2>
              <button
                @click="showPasswords = !showPasswords"
                class="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold rounded-lg shadow-lg transform hover:scale-105 transition-all text-sm"
              >
                {{ showPasswords ? '🔒 Masquer' : '🔓 Résultats' }}
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="participant in participants"
                :key="participant.id"
                class="bg-gradient-to-br from-purple-900 to-gray-800 rounded-lg p-3 border border-purple-400 shadow-md"
              >
                <div class="text-white space-y-2">
                  <div class="flex items-center gap-2 border-b border-purple-500 pb-2">
                    <span class="text-lg">👤</span>
                    <div class="font-bold text-base text-purple-300 truncate">{{ participant.name }}</div>
                  </div>

                  <div class="flex items-center gap-2 bg-gray-800 bg-opacity-50 p-2 rounded">
                    <span class="text-sm">📧</span>
                    <div class="text-gray-200 text-xs break-all">{{ participant.email }}</div>
                  </div>

                  <div v-if="showPasswords" class="flex items-center gap-2 bg-gray-800 bg-opacity-50 p-2 rounded animate-pulse">
                    <span class="text-sm">🔑</span>
                    <div class="font-mono text-sm text-yellow-300 tracking-wider">
                      {{ maskPassword(participant.password) }}
                    </div>
                  </div>
                  <div v-else class="flex items-center gap-2 bg-gray-700 bg-opacity-30 p-2 rounded">
                    <span class="text-sm opacity-50">🔒</span>
                    <div class="font-mono text-xs text-gray-500 italic">
                      Mot de passe masqué
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Message de fin -->
            <div class="mt-4 text-center">
              <div class="bg-gradient-to-r from-green-600 to-blue-600 rounded-lg p-4 inline-block">
                <p class="text-white text-sm font-bold mb-1">
                  💡 Rappelez-vous :
                </p>
                <p class="text-white text-lg font-black">
                  Le meilleur antivirus, c'est VOUS !
                </p>
              </div>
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
const questions = ref<any[]>([])
const currentQuestionIndex = ref(0)
const answersCount = ref({ totalParticipants: 0, answeredCount: 0 })
const currentPhase = ref<'answer' | 'results' | 'finished'>('answer')
const stats = ref<any>(null)
const participants = ref<any[]>([])
const showPasswords = ref(false)

const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value]
})

const getOptionColor = (index: number) => {
  const colors = [
    'bg-red-600 border-red-400 text-white',
    'bg-blue-600 border-blue-400 text-white',
    'bg-yellow-600 border-yellow-400 text-white',
    'bg-green-600 border-green-400 text-white'
  ]
  return colors[index] || colors[0]
}

const getOptionStat = (index: number) => {
  if (!stats.value) return { count: 0, percentage: 0 }
  return stats.value.optionStats[index] || { count: 0, percentage: 0 }
}

const maskPassword = (password: string) => {
  if (!password) return ''

  const halfLength = Math.floor(password.length / 2)
  const visiblePart = password.substring(0, halfLength)
  const maskedPart = '*'.repeat(password.length - halfLength)
  return visiblePart + maskedPart
}

const fetchSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session
    currentQuestionIndex.value = session.value.currentQuestion
    currentPhase.value = session.value.questionPhase || 'answer'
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

const fetchStats = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}/stats`)
    stats.value = data.stats

    // Si c'est la dernière question, récupérer la liste des participants
    if (currentQuestionIndex.value === questions.value.length - 1) {
      await fetchParticipants()
    }
  } catch (err) {
    console.error('Erreur lors de la récupération des stats:', err)
  }
}

const fetchParticipants = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}/participants`)
    participants.value = data.participants
  } catch (err) {
    console.error('Erreur lors de la récupération des participants:', err)
  }
}

const setPhase = async (phase: 'answer' | 'results') => {
  try {
    await useApi(`/api/sessions/${sessionId.value}/phase`, {
      method: 'PUT',
      body: { phase }
    })
    currentPhase.value = phase

    // Charger les stats si on passe en phase results
    if (phase === 'results') {
      await fetchStats()
    }
  } catch (err) {
    console.error('Erreur lors du changement de phase:', err)
  }
}

const setCurrentQuestion = async (index: number) => {
  currentQuestionIndex.value = index
  try {
    await useApi(`/api/sessions/${sessionId.value}/update`, {
      method: 'POST',
      body: { currentQuestion: index }
    })
    // Réinitialiser à la phase answer
    await setPhase('answer')
  } catch (err) {
    console.error('Erreur lors du changement de question:', err)
  }
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    setCurrentQuestion(currentQuestionIndex.value + 1)
  }
}

const showFinalPage = async () => {
  await fetchParticipants()
  currentPhase.value = 'finished'

  // Envoyer les emails automatiquement
  await sendEmailsToParticipants()
}

const sendEmailsToParticipants = async () => {
  try {
    console.log('📧 Envoi automatique des emails aux participants...')
    const data = await useApi(`/api/sessions/${sessionId.value}/send-emails`, {
      method: 'POST'
    })
    console.log('✅ Emails envoyés avec succès:', data)
  } catch (err) {
    console.error('❌ Erreur lors de l\'envoi des emails:', err)
  }
}

const exitFullscreen = () => {
  navigateTo(`/admin/session/${sessionId.value}`)
}

const fetchAnswersCount = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}/answers-count`)
    answersCount.value = data
  } catch (err) {
    // Silent error
  }
}

const pollSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session

    // Synchro de la question seulement si elle a changé
    if (currentQuestionIndex.value !== session.value.currentQuestion) {
      currentQuestionIndex.value = session.value.currentQuestion
    }

    // Récupérer le nombre de réponses
    await fetchAnswersCount()

    // Passer automatiquement en phase results si tout le monde a répondu
    if (currentPhase.value === 'answer' &&
        answersCount.value.totalParticipants > 0 &&
        answersCount.value.answeredCount === answersCount.value.totalParticipants) {
      await setPhase('results')
    }

    // Charger les stats si on est en phase results
    if (currentPhase.value === 'results') {
      await fetchStats()
    }
  } catch (err) {
    // Silent error
  }
}

let pollingInterval: any = null

onMounted(async () => {
  await Promise.all([fetchSession(), fetchQuestions(), fetchAnswersCount()])

  // Polling toutes les secondes
  pollingInterval = setInterval(pollSession, 1000)
})

onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
})
</script>