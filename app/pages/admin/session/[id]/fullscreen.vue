<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
    <div v-if="currentQuestion" class="min-h-screen flex flex-col">
      <!-- Header compact avec contrôles -->
      <div class="flex justify-between items-center p-4 bg-gray-900 bg-opacity-80">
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
          <button
            v-if="currentQuestionIndex > 0"
            @click="previousQuestion"
            class="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded transition-colors"
          >
            ←
          </button>
          <button
            v-if="currentQuestionIndex < questions.length - 1"
            @click="nextQuestion"
            class="px-4 py-2 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
          >
            →
          </button>
        </div>
      </div>

      <!-- Question et réponses en plein écran -->
      <div class="flex-1 flex flex-col p-8">
        <!-- Question -->
        <div class="mb-8">
          <h1 class="text-5xl md:text-7xl font-bold text-white text-center">
            {{ currentQuestion.question }}
          </h1>
        </div>

        <!-- Grid de réponses fullscreen -->
        <div class="flex-1 grid grid-cols-2 gap-6">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            :class="[
              'rounded-3xl border-8 flex items-center justify-center p-8 transition-all',
              getOptionColor(index)
            ]"
          >
            <div class="text-center">
              <div class="text-8xl font-black mb-6">
                {{ String.fromCharCode(65 + index) }}
              </div>
              <div class="text-3xl font-bold leading-tight">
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

const fetchSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session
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

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    setCurrentQuestion(currentQuestionIndex.value - 1)
  }
}

const exitFullscreen = () => {
  navigateTo(`/admin/session/${sessionId.value}`)
}

let pollingInterval: NodeJS.Timeout | null = null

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
    currentQuestionIndex.value = session.value.currentQuestion

    // Récupérer aussi le nombre de réponses
    await fetchAnswersCount()
  } catch (err) {
    // Silent error
  }
}

onMounted(async () => {
  await Promise.all([fetchSession(), fetchQuestions(), fetchAnswersCount()])

  // Polling pour synchroniser la question courante et le nombre de réponses
  pollingInterval = setInterval(pollSession, 1000)
})

onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
})
</script>
