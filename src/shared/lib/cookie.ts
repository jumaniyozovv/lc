export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null
  return null
}

export const setCookie = (
  name: string,
  value: string,
  options: { expires?: string; path?: string; sameSite?: string } = {}
): void => {
  if (typeof document === 'undefined') return
  let cookieString = `${name}=${value}`
  if (options.expires) {
    cookieString += `; expires=${options.expires}`
  }
  if (options.path) {
    cookieString += `; path=${options.path}`
  }
  if (options.sameSite) {
    cookieString += `; samesite=${options.sameSite}`
  }
  document.cookie = cookieString
}

export const removeCookie = (name: string): void => {
  setCookie(name, '', { expires: new Date(0).toUTCString(), path: '/' })
}