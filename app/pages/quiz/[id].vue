<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
    <!-- Waiting state -->
    <div v-if="session?.status === 'waiting'" class="min-h-screen flex items-center justify-center p-4">
      <div class="bg-gray-800 rounded-lg p-8 border border-yellow-500 text-center max-w-md">
        <div class="mb-4">
          <svg class="animate-spin h-12 w-12 mx-auto text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-white mb-2">En attente...</h2>
        <p class="text-gray-400">L'administrateur va bientôt démarrer le quiz</p>
      </div>
    </div>

    <!-- Active quiz - Fullscreen cards -->
    <div v-else-if="session?.status === 'active' && currentQuestion && !hasAnswered" class="min-h-screen flex flex-col p-4">
      <!-- Compact header -->
      <div class="text-center mb-4">
        <h1 class="text-xl font-bold text-green-400 font-mono">
          {{ session?.name }}
        </h1>
        <p class="text-gray-400 text-sm">Question {{ session.currentQuestion + 1 }} / {{ totalQuestions }}</p>
      </div>

      <!-- Fullscreen answer cards -->
      <div class="flex-1 grid grid-cols-2 gap-4">
        <button
          v-for="(option, index) in currentQuestion.options"
          :key="index"
          @click="selectAnswer(index)"
          :class="[
            'rounded-3xl border-8 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center',
            getOptionColor(index),
            selectedAnswer === index && 'ring-8 ring-white'
          ]"
        >
          <div class="text-center">
            <div :class="['text-9xl font-black mb-4', getOptionTextColor(index)]">
              {{ String.fromCharCode(65 + index) }}
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- Cybersecurity Loader - Waiting for next question -->
    <div v-else-if="session?.status === 'active' && hasAnswered" class="min-h-screen flex items-center justify-center p-4">
      <div class="text-center">
        <!-- Animated hexagon loader -->
        <div class="relative w-48 h-48 mx-auto mb-8">
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="w-32 h-32 border-4 border-green-500 animate-spin" style="clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"></div>
          </div>
          <div class="absolute inset-0 flex items-center justify-center animate-pulse">
            <div class="w-24 h-24 border-4 border-blue-500" style="clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"></div>
          </div>
          <div class="absolute inset-0 flex items-center justify-center">
            <span class="text-4xl">🔒</span>
          </div>
        </div>

        <!-- Matrix-style text -->
        <div class="space-y-4">
          <h2 class="text-3xl font-bold text-green-400 font-mono animate-pulse">
            [ PROCESSING ]
          </h2>
          <div class="text-green-500 font-mono text-lg space-y-2">
            <p class="animate-pulse">▓▓▓▓▓▓▓▓▓▓ ENCRYPTING DATA ▓▓▓▓▓▓▓▓▓▓</p>
            <p class="animate-pulse delay-100">// Waiting for next question...</p>
            <p class="text-gray-400 text-sm mt-4">
              {{ answerResult ? '✓ Réponse correcte enregistrée' : '✗ Réponse incorrecte enregistrée' }}
            </p>
          </div>
        </div>

        <!-- Binary rain effect -->
        <div class="mt-8 font-mono text-green-500 text-xs opacity-30 overflow-hidden h-20">
          <div class="animate-scroll">
            <p>01001000 01100001 01100011 01101011 01101001 01101110 01100111</p>
            <p>01010011 01100101 01100011 01110101 01110010 01101001 01110100</p>
            <p>01000011 01111001 01100010 01100101 01110010 01010011 01100101</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Finished state -->
    <div v-else-if="session?.status === 'finished'" class="min-h-screen flex items-center justify-center p-4">
      <div class="bg-gray-800 rounded-lg p-8 border border-blue-500 text-center max-w-md">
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

      // Vérifier si on a déjà répondu à cette question via l'API
      try {
        const checkData = await useApi('/api/answers/check', {
          method: 'POST',
          body: {
            questionId: question.id,
            sessionId: sessionId.value
          }
        })

        if (checkData.hasAnswered) {
          hasAnswered.value = true
          answerResult.value = checkData.isCorrect
          answeredQuestionIds.value.add(question.id)
        } else {
          selectedAnswer.value = null
          hasAnswered.value = false
          answerResult.value = false
        }
      } catch (checkErr) {
        // Si l'API échoue, utiliser l'état local
        if (answeredQuestionIds.value.has(question.id)) {
          hasAnswered.value = true
        } else {
          selectedAnswer.value = null
          hasAnswered.value = false
          answerResult.value = false
        }
      }
    }
  } catch (err) {
    console.error('Erreur:', err)
  }
}

const getOptionColor = (index: number) => {
  const colors = [
    'bg-red-600 border-red-400',
    'bg-blue-600 border-blue-400',
    'bg-yellow-500 border-yellow-300',
    'bg-green-600 border-green-400'
  ]
  return colors[index] || colors[0]
}

const getOptionTextColor = (index: number) => {
  const colors = [
    'text-red-100',
    'text-blue-100',
    'text-yellow-100',
    'text-green-100'
  ]
  return colors[index] || colors[0]
}

const selectAnswer = async (index: number) => {
  if (hasAnswered.value) return

  selectedAnswer.value = index

  // Auto-submit après sélection
  await submitAnswer()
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
