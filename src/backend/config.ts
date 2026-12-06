// Token expiry configurations
export const ACCESS_TOKEN_EXPIRES_IN = '3m'
export const REFRESH_TOKEN_EXPIRES_IN = '7d'

export const ACCESS_TOKEN_MAX_AGE = 3 * 60 // 3 minutes in seconds
export const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 // 7 days in seconds

// Bcrypt salt rounds
export const BCROUNDS = 10

// Cookie settings
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
} as const