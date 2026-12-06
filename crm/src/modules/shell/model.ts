export function subscriptionDaysLeft(expiresAt: string | null | undefined, now: number) {
  if (!expiresAt) return null
  const expiry = Date.parse(expiresAt)
  if (!Number.isFinite(expiry)) return null
  return Math.max(0, Math.ceil((expiry - now) / 86_400_000))
}
