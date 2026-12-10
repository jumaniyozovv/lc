import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/',
  withCredentials: true,
})

let refreshPromise: Promise<void> | null = null

const SKIP_REFRESH_URLS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
]

api.interceptors.response.use(
  <T>(response: AxiosResponse<T>) => response,
  async (error) => {
    const originalRequest = error.config as RetryableConfig | undefined
    const requestUrl = originalRequest?.url || ''

    const shouldSkip = SKIP_REFRESH_URLS.some((url) => requestUrl.includes(url))

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkip
    ) {
      originalRequest._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              '/api/auth/refresh',
              {},
              {
                baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/',
                withCredentials: true,
              }
            )
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null
            })
        }

        await refreshPromise
        return api(originalRequest)
      } catch (refreshError) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
          window.dispatchEvent(new Event('auth:unauthorized'))
        }
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api