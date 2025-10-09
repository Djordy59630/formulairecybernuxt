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
const currentPhase = ref<'answer' | 'results'>('answer')
const stats = ref<any>(null)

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
  } catch (err) {
    console.error('Erreur lors de la récupération des stats:', err)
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