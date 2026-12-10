export function signUserId(id: string) {
  return id
}

export function verifyToken(token?: string): string | null {
  if (!token) return null
  return token
}