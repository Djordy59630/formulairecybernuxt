<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <!-- Logo/Titre -->
      <div class="text-center mb-8">
        <h1 class="text-5xl font-bold text-green-400 mb-2 font-mono">
          &lt;CYBER QUIZ/&gt;
        </h1>
        <p class="text-gray-400">Testez vos connaissances en cybersécurité</p>
      </div>

      <!-- Card -->
      <div class="bg-gray-800 rounded-lg shadow-2xl p-8 border border-green-500">
        <div class="mb-6">
          <div class="flex border-b border-gray-700">
            <button
              @click="activeTab = 'register'"
              :class="[
                'flex-1 py-3 text-center font-semibold transition-colors',
                activeTab === 'register'
                  ? 'text-green-400 border-b-2 border-green-400'
                  : 'text-gray-400 hover:text-gray-300'
              ]"
            >
              Inscription
            </button>
            <button
              @click="activeTab = 'login'"
              :class="[
                'flex-1 py-3 text-center font-semibold transition-colors',
                activeTab === 'login'
                  ? 'text-green-400 border-b-2 border-green-400'
                  : 'text-gray-400 hover:text-gray-300'
              ]"
            >
              Connexion
            </button>
          </div>
        </div>

        <!-- Message d'erreur -->
        <div v-if="error" class="mb-4 p-3 bg-red-900 border border-red-700 rounded text-red-200 text-sm">
          {{ error }}
        </div>

        <!-- Formulaire d'inscription -->
        <form v-if="activeTab === 'register'" @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="block text-gray-300 mb-2 text-sm">Nom complet</label>
            <input
              v-model="registerForm.name"
              type="text"
              required
              class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label class="block text-gray-300 mb-2 text-sm">Email</label>
            <input
              v-model="registerForm.email"
              type="email"
              required
              class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label class="block text-gray-300 mb-2 text-sm">Mot de passe</label>
            <input
              v-model="registerForm.password"
              type="password"
              required
              class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
              placeholder="••••••••"
            />
            <p class="text-xs text-gray-400 mt-1">
              Min. 8 caractères : majuscule, minuscule, chiffre et caractère spécial
            </p>
            <div v-if="registerForm.password" class="mt-2 space-y-1">
              <div class="flex items-center gap-2 text-xs">
                <span :class="passwordValidation.hasMinLength ? 'text-green-400' : 'text-red-400'">
                  {{ passwordValidation.hasMinLength ? '✓' : '✗' }} Au moins 8 caractères
                </span>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span :class="passwordValidation.hasUppercase ? 'text-green-400' : 'text-red-400'">
                  {{ passwordValidation.hasUppercase ? '✓' : '✗' }} Une majuscule
                </span>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span :class="passwordValidation.hasLowercase ? 'text-green-400' : 'text-red-400'">
                  {{ passwordValidation.hasLowercase ? '✓' : '✗' }} Une minuscule
                </span>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span :class="passwordValidation.hasNumber ? 'text-green-400' : 'text-red-400'">
                  {{ passwordValidation.hasNumber ? '✓' : '✗' }} Un chiffre
                </span>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span :class="passwordValidation.hasSpecial ? 'text-green-400' : 'text-red-400'">
                  {{ passwordValidation.hasSpecial ? '✓' : '✗' }} Un caractère spécial (!@#$%^&*)
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            :disabled="loading || !isPasswordValid"
            class="w-full py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Inscription...' : 'S\'inscrire' }}
          </button>
        </form>

        <!-- Formulaire de connexion -->
        <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-gray-300 mb-2 text-sm">Email</label>
            <input
              v-model="loginForm.email"
              type="email"
              required
              class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label class="block text-gray-300 mb-2 text-sm">Mot de passe</label>
            <input
              v-model="loginForm.password"
              type="password"
              required
              class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded text-white focus:border-green-500 focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 bg-green-500 hover:bg-green-600 text-gray-900 font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>
      </div>

      <!-- Footer -->
      <p class="text-center text-gray-500 text-sm mt-6 font-mono">
        &lt;/&gt; Conférence Cybersécurité 2025
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { register, login } = useAuth()
const route = useRoute()

const activeTab = ref('register')
const loading = ref(false)
const error = ref('')

const registerForm = reactive({
  name: '',
  email: '',
  password: ''
})

const loginForm = reactive({
  email: '',
  password: ''
})

const passwordValidation = computed(() => {
  const password = registerForm.password
  return {
    hasMinLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  }
})

const isPasswordValid = computed(() => {
  const validation = passwordValidation.value
  return validation.hasMinLength &&
         validation.hasUppercase &&
         validation.hasLowercase &&
         validation.hasNumber &&
         validation.hasSpecial
})

const handleRegister = async () => {
  try {
    loading.value = true
    error.value = ''

    if (!isPasswordValid.value) {
      error.value = 'Le mot de passe ne respecte pas les critères de sécurité'
      loading.value = false
      return
    }

    const data = await register(
      registerForm.email,
      registerForm.name,
      registerForm.password,
      'user'
    )

    // Rediriger selon le rôle retourné par l'API
    if (data.user.role === 'admin') {
      navigateTo('/admin')
    } else {
      // Vérifier s'il y a un paramètre redirect
      const redirectParam = route.query.redirect as string
      if (redirectParam) {
        navigateTo(`/dashboard?redirect=${encodeURIComponent(redirectParam)}`)
      } else {
        navigateTo('/dashboard')
      }
    }
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de l\'inscription'
  } finally {
    loading.value = false
  }
}

const handleLogin = async () => {
  try {
    loading.value = true
    error.value = ''

    const data = await login(loginForm.email, loginForm.password)

    // Rediriger selon le rôle
    if (data.user.role === 'admin') {
      navigateTo('/admin')
    } else {
      // Vérifier s'il y a un paramètre redirect
      const redirectParam = route.query.redirect as string
      if (redirectParam) {
        navigateTo(`/dashboard?redirect=${encodeURIComponent(redirectParam)}`)
      } else {
        navigateTo('/dashboard')
      }
    }
  } catch (err: any) {
    error.value = err.data?.message || 'Erreur lors de la connexion'
  } finally {
    loading.value = false
  }
}
</script>
