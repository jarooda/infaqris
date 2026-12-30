// Server messages (server/api, server/utils) → locale keys. Unlisted messages return
// undefined, so callers show their own translated fallback.
const KEYS: Record<string, string> = {
  'Human verification required.': 'errors.humanRequired',
  'Human verification failed. Please try again.': 'errors.humanFailed',
  'Authentication required': 'errors.signInAgain',
  'Admin access required': 'errors.adminOnly',
  'Location not found': 'errors.notFound',
  'Name is required': 'errors.nameRequired',
  'Name must be 100 characters or fewer': 'errors.nameTooLong',
  'Description must be 100 characters or fewer': 'errors.descriptionTooLong',
  'QRIS string is required': 'errors.qrisRequired',
  'Valid location is required': 'errors.locationRequired',
  'Review AI sedang nonaktif (AI_REVIEW_MODE).': 'errors.aiOff',
  'Submission ini sudah tidak pending.': 'errors.notPending',
}

// True when the server refused the change, so retrying won't help. Timeouts, rate limits,
// 5xx and network errors return false: those stay queued.
export function isRejected(e: any): boolean {
  const status = e?.response?.status ?? e?.status
  return status >= 400 && status < 500 && status !== 408 && status !== 429
}

export function serverErrorKey(e: any): string | undefined {
  return KEYS[e?.data?.message]
}
