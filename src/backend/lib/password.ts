// Password hashing module using bcrypt
import bcrypt from 'bcryptjs'
import { BCROUNDS } from '../config'

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, BCROUNDS)
}

export const comparePassword = async (
  candidate: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(candidate, hash)
}