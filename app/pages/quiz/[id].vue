<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-4">
    <div class="max-w-3xl mx-auto">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-2xl md:text-3xl font-bold text-green-400 font-mono mb-2">
          {{ session?.name }}
        </h1>
        <ClientOnly>
          <p class="text-gray-400">{{ user?.name }}</p>
        </ClientOnly>
      </div>

      <!-- Waiting state -->
      <div v-if="session?.status === 'waiting'" class="bg-gray-800 rounded-lg p-8 border border-yellow-500 text-center">
        <div class="mb-4">
          <svg class="animate-spin h-12 w-12 mx-auto text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">En attente...</h2>
        <p class="text-gray-400">L'administrateur va bientôt démarrer le quiz</p>
      </div>

      <!-- Active quiz -->
      <div v-else-if="session?.status === 'active' && currentQuestion" class="bg-gray-800 rounded-lg p-6 md:p-8 border border-green-500">
        <!-- Progress -->
        <div class="mb-6">
          <div class="flex justify-between items-center mb-2">
            <span class="text-green-400 font-mono text-sm">
              Question {{ session.currentQuestion + 1 }} / {{ totalQuestions }}
            </span>
            <span class="text-gray-400 text-sm">
              {{ answeredQuestions }} répondues
            </span>
          </div>
          <div class="w-full bg-gray-700 rounded-full h-2">
            <div
              class="bg-green-500 h-2 rounded-full transition-all"
              :style="{ width: `${(answeredQuestions / totalQuestions) * 100}%` }"
            ></div>
          </div>
        </div>

        <!-- Question -->
        <h2 class="text-xl md:text-2xl font-bold text-white mb-6">
          {{ currentQuestion.question }}
        </h2>

        <!-- Options -->
        <div class="grid grid-cols-1 gap-3 md:gap-4 mb-6">
          <button
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            @click="selectAnswer(index)"
            :disabled="hasAnswered"
            :class="[
              'p-4 md:p-6 rounded-lg border-2 transition-all text-left',
              selectedAnswer === index
                ? hasAnswered
                  ? answerResult
                    ? 'bg-green-900 border-green-500'
                    : 'bg-red-900 border-red-500'
                  : 'bg-blue-900 border-blue-500'
                : 'bg-gray-700 border-gray-600 hover:border-gray-500',
              hasAnswered && 'opacity-75 cursor-not-allowed'
            ]"
          >
            <div class="flex items-center">
              <span class="text-xl md:text-2xl font-bold text-green-400 mr-3 md:mr-4">
                {{ String.fromCharCode(65 + index) }}
              </span>
              <span class="text-white text-base md:text-lg">{{ option }}</span>
              <span v-if="selectedAnswer === index && hasAnswered" class="ml-auto text-xl md:text-2xl">
                {{ answerResult ? '✓' : '✗' }}
              </span>
            </div>
          </button>
        </div>

        <!-- Submit button -->
        <button
          v-if="!hasAnswered"
          @click="submitAnswer"
          :disabled="selectedAnswer === null || submitting"
          class="w-full py-3 md:py-4 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitting ? 'Envoi...' : 'Valider ma réponse' }}
        </button>

        <!-- Answer feedback -->
        <div v-if="hasAnswered" class="mt-4 p-4 rounded-lg" :class="answerResult ? 'bg-green-900 border border-green-500' : 'bg-red-900 border border-red-500'">
          <p class="text-white font-semibold">
            {{ answerResult ? '✓ Bonne réponse !' : '✗ Mauvaise réponse' }}
          </p>
        </div>
      </div>

      <!-- Finished state -->
      <div v-else-if="session?.status === 'finished'" class="bg-gray-800 rounded-lg p-8 border border-blue-500 text-center">
        <h2 class="text-2xl md:text-3xl font-bold text-white mb-4">Quiz terminé !</h2>
        <p class="text-gray-400 mb-6">Vous avez répondu à toutes les questions</p>
        <button
          @click="$router.push('/dashboard')"
          class="px-6 py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors"
        >
          Retour au dashboard
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const { user } = useAuth()
const route = useRoute()
const sessionId = computed(() => parseInt(route.params.id as string))

const session = ref<any>(null)
const currentQuestion = ref<any>(null)
const selectedAnswer = ref<number | null>(null)
const hasAnswered = ref(false)
const answerResult = ref(false)
const submitting = ref(false)
const answeredQuestions = ref(0)
const totalQuestions = ref(20)
const answeredQuestionIds = ref<Set<number>>(new Set())

const fetchSession = async () => {
  try {
    const data = await useApi(`/api/sessions/${sessionId.value}`)
    session.value = data.session

    // Récupérer la question actuelle si la session est active
    if (session.value.status === 'active') {
      await fetchCurrentQuestion()
    }
  } catch (err) {
    console.error('Erreur:', err)
  }
}

const fetchCurrentQuestion = async () => {
  try {
    const data = await useApi('/api/questions')
    const questionIndex = session.value.currentQuestion
    const question = data.questions[questionIndex]

    // Si c'est une nouvelle question, réinitialiser l'état
    if (!currentQuestion.value || currentQuestion.value.id !== question.id) {
      currentQuestion.value = question

      // Vérifier si on a déjà répondu à cette question
      if (answeredQuestionIds.value.has(question.id)) {
        hasAnswered.value = true
      } else {
        selectedAnswer.value = null
        hasAnswered.value = false
        answerResult.value = false
      }
    }
  } catch (err) {
    console.error('Erreur:', err)
  }
}

const selectAnswer = (index: number) => {
  if (!hasAnswered.value) {
    selectedAnswer.value = index
  }
}

const submitAnswer = async () => {
  if (selectedAnswer.value === null || submitting.value) return

  try {
    submitting.value = true

    const data = await useApi('/api/answers/submit', {
      method: 'POST',
      body: {
        questionId: currentQuestion.value.id,
        sessionId: sessionId.value,
        selectedAnswer: selectedAnswer.value
      }
    })

    hasAnswered.value = true
    answerResult.value = data.isCorrect
    answeredQuestionIds.value.add(currentQuestion.value.id)
    answeredQuestions.value = answeredQuestionIds.value.size
  } catch (err: any) {
    console.error('Erreur:', err)
    alert(err.data?.message || 'Erreur lors de l\'envoi de la réponse')
  } finally {
    submitting.value = false
  }
}

let intervalId: NodeJS.Timeout | null = null

onMounted(async () => {
  await fetchSession()

  // Rafraîchir la session toutes les 3 secondes pour détecter les changements
  intervalId = setInterval(fetchSession, 3000)
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>
