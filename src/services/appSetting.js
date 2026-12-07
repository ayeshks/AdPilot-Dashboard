import axios from 'axios'

/**
 * AdPilot API configuration, HTTP methods, cookie token storage,
 * and automatic refresh token handling.
 */
export const APP_CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  TIMEOUT: 15000,
  ENDPOINTS: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/me',
    MCP_AUTH_TOKEN: (userID) => `/auth/authToken/${encodeURIComponent(userID)}`,
    MCP_CONNECT: '/auth/mcp-connect',
    META_TOKEN: '/meta/token',
    SCRAPING_KEYWORD: '/scraping/keyword',
    SCRAPING_BY_USER: (userID) => `/scraping/${encodeURIComponent(userID)}`,
    SCRAPING_RUN: '/scraping/run',
    SCRAPING_RECENT: (userID) => `/scraping/recent/${encodeURIComponent(userID)}`,
  },
  COOKIE_KEYS: {
    ACCESS_TOKEN: 'adpilot_token',
    REFRESH_TOKEN: 'adpilot_refresh_token',
    USER: 'adpilot_user',
    REMEMBER_ME: 'adpilot_remember_me',
  },
  DEFAULT_COOKIE_DAYS: 7,
}

// Optional callback registered by Vue Router to redirect without full page reload
let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

/**
 * Native browser cookie helpers.
 */
function isSecureContextCookie() {
  return typeof window !== 'undefined' && window.location?.protocol === 'https:'
}

export function setCookie(name, value, maxAgeSeconds = null) {
  if (typeof document === 'undefined') return
  const parts = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    'path=/',
    'SameSite=Lax',
  ]

  if (typeof maxAgeSeconds === 'number' && Number.isFinite(maxAgeSeconds) && maxAgeSeconds > 0) {
    parts.push(`max-age=${Math.floor(maxAgeSeconds)}`)
  }

  if (isSecureContextCookie()) {
    parts.push('Secure')
  }

  document.cookie = parts.join('; ')
}

export function getCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return null
  const encodedName = `${encodeURIComponent(name)}=`
  const cookies = document.cookie.split(';')

  for (const rawCookie of cookies) {
    const cookie = rawCookie.trim()
    if (cookie.startsWith(encodedName)) {
      try {
        return decodeURIComponent(cookie.slice(encodedName.length))
      } catch {
        return cookie.slice(encodedName.length)
      }
    }
  }
  return null
}

export function deleteCookie(name) {
  if (typeof document === 'undefined') return
  const parts = [
    `${encodeURIComponent(name)}=`,
    'path=/',
    'max-age=0',
    'SameSite=Lax',
  ]
  if (isSecureContextCookie()) {
    parts.push('Secure')
  }
  document.cookie = parts.join('; ')
}

/**
 * Compute remaining seconds from JWT `exp` claim if available, else fallback to DEFAULT_COOKIE_DAYS.
 */
function getTokenMaxAgeSeconds(token) {
  const fallback = APP_CONFIG.DEFAULT_COOKIE_DAYS * 24 * 60 * 60
  if (!token || typeof token !== 'string') return fallback

  try {
    const parts = token.split('.')
    if (parts.length !== 3) return fallback
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    if (typeof payload?.exp === 'number') {
      const remaining = payload.exp - Math.floor(Date.now() / 1000)
      if (remaining > 0) return remaining
    }
  } catch {
    // Fallback to default lifetime if token is opaque or non-JWT
  }

  return fallback
}

/**
 * Cookie-backed auth storage helpers.
 */
export function getAccessToken() {
  return getCookie(APP_CONFIG.COOKIE_KEYS.ACCESS_TOKEN)
}

export function getRefreshToken() {
  return getCookie(APP_CONFIG.COOKIE_KEYS.REFRESH_TOKEN)
}

export function getStoredUser() {
  const raw = getCookie(APP_CONFIG.COOKIE_KEYS.USER)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setTokens({ accessToken, refreshToken, user }, rememberMe = null) {
  const persistent =
    rememberMe !== null
      ? Boolean(rememberMe)
      : getCookie(APP_CONFIG.COOKIE_KEYS.REMEMBER_ME) === 'true'

  const maxAge = persistent ? getTokenMaxAgeSeconds(accessToken) : null

  if (rememberMe !== null) {
    if (persistent) {
      setCookie(APP_CONFIG.COOKIE_KEYS.REMEMBER_ME, 'true', maxAge)
    } else {
      deleteCookie(APP_CONFIG.COOKIE_KEYS.REMEMBER_ME)
    }
  }

  if (accessToken) {
    setCookie(APP_CONFIG.COOKIE_KEYS.ACCESS_TOKEN, accessToken, maxAge)
  }

  if (refreshToken) {
    setCookie(APP_CONFIG.COOKIE_KEYS.REFRESH_TOKEN, refreshToken, maxAge)
  }

  if (user) {
    setCookie(APP_CONFIG.COOKIE_KEYS.USER, JSON.stringify(user), maxAge)
  }
}

export function clearTokens() {
  for (const key of Object.values(APP_CONFIG.COOKIE_KEYS)) {
    deleteCookie(key)
  }
}

export function isAuthenticated() {
  return Boolean(getAccessToken())
}

/**
 * Response envelope helpers matching AdPilot API (`{ isSuccess, errorMessage, userMessage, value }`).
 */
export function extractApiError(payload, fallback = 'Something went wrong. Please try again.') {
  return (
    payload?.errorMessage ||
    payload?.userMessage ||
    payload?.message ||
    payload?.error ||
    fallback
  )
}

function extractAuthPayload(data) {
  const value = data?.value || data?.data || data || {}
  const accessToken =
    value?.token || value?.accessToken || data?.token || data?.accessToken || null
  const refreshToken = value?.refreshToken || data?.refreshToken || null
  const user = value?.user || data?.user || null

  return { accessToken, refreshToken, user }
}

/**
 * Main Axios instance for all API requests.
 */
export const apiClient = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: APP_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

/**
 * Dedicated bare Axios instance for token refresh to avoid interceptor recursion.
 */
const refreshClient = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: APP_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Queue concurrent requests that fail with 401 while a refresh request is already in flight
let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  for (const promise of failedQueue) {
    if (error) {
      promise.reject(error)
    } else {
      promise.resolve(token)
    }
  }
  failedQueue = []
}

function handleSessionExpired() {
  clearTokens()
  if (typeof unauthorizedHandler === 'function') {
    unauthorizedHandler()
  } else if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

// Request interceptor: attach Bearer access token from cookie
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token && !config.headers?.Authorization) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor: refresh expired access tokens automatically on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    // Skip refresh handling for non-401 errors, retries, or auth endpoints themselves
    const requestUrl = originalRequest?.url || ''
    const isAuthEndpoint =
      requestUrl.includes(APP_CONFIG.ENDPOINTS.LOGIN) ||
      requestUrl.includes(APP_CONFIG.ENDPOINTS.REGISTER) ||
      requestUrl.includes(APP_CONFIG.ENDPOINTS.REFRESH_TOKEN)

    if (status !== 401 || !originalRequest || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error)
    }

    const currentRefreshToken = getRefreshToken()
    if (!currentRefreshToken) {
      handleSessionExpired()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then((newAccessToken) => {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return apiClient(originalRequest)
        })
        .catch((queueErr) => Promise.reject(queueErr))
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const { data } = await refreshClient.post(APP_CONFIG.ENDPOINTS.REFRESH_TOKEN, {
        refreshToken: currentRefreshToken,
      })

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
        extractAuthPayload(data)

      if (!newAccessToken) {
        throw new Error('Invalid refresh token response: missing access token')
      }

      setTokens({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken || currentRefreshToken,
      })

      apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`
      processQueue(null, newAccessToken)

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      handleSessionExpired()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

/**
 * Generic HTTP API methods returning response data directly.
 */
export const apiMethod = {
  async get(url, config = {}) {
    const response = await apiClient.get(url, config)
    return response.data
  },
  async post(url, data = {}, config = {}) {
    const response = await apiClient.post(url, data, config)
    return response.data
  },
  async put(url, data = {}, config = {}) {
    const response = await apiClient.put(url, data, config)
    return response.data
  },
  async patch(url, data = {}, config = {}) {
    const response = await apiClient.patch(url, data, config)
    return response.data
  },
  async delete(url, config = {}) {
    const response = await apiClient.delete(url, config)
    return response.data
  },
}

/**
 * Authentication API helpers built on top of apiMethod & cookie storage.
 */
export const authApi = {
  /**
   * Register a new user account.
   * Intentionally does NOT store the returned token so the user signs in via the login page.
   */
  async register({ name, email, contact, password }) {
    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.REGISTER, {
      name,
      email,
      contact,
      password,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Registration failed. Please try again.'))
    }

    return {
      isSuccess: data?.isSuccess ?? true,
      userMessage: data?.userMessage || 'Registration successful. Please sign in.',
      user: data?.value?.user || null,
    }
  },

  /**
   * Authenticate with email & password and store the JWT token in a cookie.
   */
  async login({ email, password }, rememberMe = true) {
    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.LOGIN, {
      email,
      password,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Invalid email or password.'))
    }

    const { accessToken, refreshToken, user } = extractAuthPayload(data)

    if (!accessToken) {
      throw new Error('Authentication succeeded but no token was returned by the server.')
    }

    setTokens(
      {
        accessToken,
        refreshToken,
        user: user || { email },
      },
      rememberMe,
    )

    return data
  },

  async refreshToken() {
    const currentRefreshToken = getRefreshToken()
    if (!currentRefreshToken) {
      throw new Error('No refresh token available')
    }

    const { data } = await refreshClient.post(APP_CONFIG.ENDPOINTS.REFRESH_TOKEN, {
      refreshToken: currentRefreshToken,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to refresh access token.'))
    }

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      extractAuthPayload(data)

    if (!newAccessToken) {
      throw new Error('Failed to refresh access token')
    }

    setTokens({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken || currentRefreshToken,
    })

    return data
  },

  async logout() {
    const currentRefreshToken = getRefreshToken()
    try {
      if (currentRefreshToken) {
        await apiClient.post(APP_CONFIG.ENDPOINTS.LOGOUT, {
          refreshToken: currentRefreshToken,
        })
      }
    } catch {
      // Proceed with local cookie cleanup even if backend logout fails
    } finally {
      clearTokens()
    }
  },
}

/**
 * MCP authentication & connection API helpers (Bearer JWT attached automatically).
 */
export const mcpApi = {
  async createAuthToken(userID) {
    if (!userID) {
      throw new Error('User ID is required to generate an MCP auth token.')
    }

    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.MCP_AUTH_TOKEN(userID), {})

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to generate MCP auth token.'))
    }

    return data
  },

  async getMcpConnect(userID) {
    if (!userID) {
      throw new Error('User ID is required to load MCP connection details.')
    }

    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.MCP_CONNECT, {
      userID,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to retrieve MCP connection details.'))
    }

    return data
  },
}

/**
 * Meta Ads integration API helpers.
 */
export const metaApi = {
  async saveMetaToken({ userID, metaToken, metaAdAccountId }) {
    if (!userID) {
      throw new Error('User ID is required to connect Meta Ads.')
    }

    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.META_TOKEN, {
      userID,
      metaToken,
      metaAdAccountId,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to save Meta token configuration.'))
    }

    return data
  },
}

/**
 * Scraping & SERP ranking API helpers (Bearer JWT attached automatically).
 */
export const scrapingApi = {
  async addKeyword({ userID, keyword }) {
    if (!userID) {
      throw new Error('User ID is required to add a keyword.')
    }

    const data = await apiMethod.post(APP_CONFIG.ENDPOINTS.SCRAPING_KEYWORD, {
      userID,
      keyword,
    })

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to add keyword.'))
    }

    return data
  },

  async getKeywords(userID) {
    if (!userID) {
      throw new Error('User ID is required to load scraping keywords.')
    }

    const data = await apiMethod.get(APP_CONFIG.ENDPOINTS.SCRAPING_BY_USER(userID))

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to fetch keywords.'))
    }

    return data
  },

  async runScraping({ userID, domain }) {
    if (!userID) {
      throw new Error('User ID is required to run scraping.')
    }

    const data = await apiMethod.post(
      APP_CONFIG.ENDPOINTS.SCRAPING_RUN,
      {
        userID,
        domain,
      },
      { timeout: 60000 },
    )

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to run scraping.'))
    }

    return data
  },

  async getRecentRuns(userID) {
    if (!userID) {
      throw new Error('User ID is required to load recent scraping runs.')
    }

    const data = await apiMethod.get(APP_CONFIG.ENDPOINTS.SCRAPING_RECENT(userID))

    if (data?.isSuccess === false) {
      throw new Error(extractApiError(data, 'Failed to fetch recent scraping records.'))
    }

    return data
  },
}

export default {
  APP_CONFIG,
  apiClient,
  apiMethod,
  authApi,
  mcpApi,
  metaApi,
  scrapingApi,
  setCookie,
  getCookie,
  deleteCookie,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  setTokens,
  clearTokens,
  isAuthenticated,
  extractApiError,
  setUnauthorizedHandler,
}
