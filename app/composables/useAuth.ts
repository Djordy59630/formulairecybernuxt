export const useAuth = () => {
  const user = useState<any>('user', () => null)
  const loading = useState('authLoading', () => false)

  const getToken = () => {
    if (process.client) {
      return localStorage.getItem('token')
    }
    return null
  }

  const setToken = (token: string) => {
    if (process.client) {
      localStorage.setItem('token', token)
    }
  }

  const removeToken = () => {
    if (process.client) {
      localStorage.removeItem('token')
    }
  }

  const fetchUser = async () => {
    try {
      loading.value = true
      const token = getToken()

      if (!token) {
        user.value = null
        return null
      }

      const data = await $fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      user.value = data.user
      return data.user
    } catch (error) {
      user.value = null
      removeToken()
      return null
    } finally {
      loading.value = false
    }
  }

  const login = async (email: string, password: string): Promise<{ user: any, token: string }> => {
    const data = await $fetch<{ user: any, token: string }>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    user.value = data.user
    setToken(data.token)
    return data
  }

  const register = async (email: string, name: string, password: string, role?: string): Promise<{ user: any, token: string }> => {
    const data = await $fetch<{ user: any, token: string }>('/api/auth/register', {
      method: 'POST',
      body: { email, name, password, role }
    })
    user.value = data.user
    setToken(data.token)
    return data
  }

  const logout = async () => {
    removeToken()
    user.value = null
    navigateTo('/')
  }

  const isAdmin = computed(() => user.value?.role === 'admin')

  return {
    user,
    loading,
    fetchUser,
    login,
    register,
    logout,
    isAdmin
  }
}
