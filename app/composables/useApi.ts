export const useApi = <T = any>(url: string, options: any = {}) => {
  const getAuthHeaders = () => {
    if (process.client) {
      const token = localStorage.getItem('token')
      if (token) {
        return {
          Authorization: `Bearer ${token}`
        }
      }
    }
    return {}
  }

  const headers = {
    ...getAuthHeaders(),
    ...options.headers
  }

  return $fetch<T>(url, {
    ...options,
    headers
  })
}
