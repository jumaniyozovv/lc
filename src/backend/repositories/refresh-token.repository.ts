import { redis } from '@/backend/lib/redis'
import { verifyRefreshToken, type Payload } from '@/backend/lib/jwt'
import { REFRESH_TOKEN_MAX_AGE } from '@/backend/config'

export async function storeRefreshToken(
  userId: string,
  token: string
): Promise<void> {
  await redis.set(`refresh_token:${userId}`, token, REFRESH_TOKEN_MAX_AGE)
}

export async function getRefreshToken(userId: string): Promise<string | null> {
  return redis.get(`refresh_token:${userId}`)
}

export async function removeRefreshToken(userId: string): Promise<void> {
  await redis.del(`refresh_token:${userId}`)
}

export async function validateRefreshToken(
  token: string
): Promise<{ valid: boolean; payload?: Payload }> {
  try {
    const payload = verifyRefreshToken(token)
    const storedToken = await getRefreshToken(payload.userId)

    if (!storedToken || storedToken !== token) {
      return { valid: false }
    }

    return { valid: true, payload }
  } catch {
    return { valid: false }
  }
}