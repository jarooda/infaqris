/**
 * Single place to configure the AI used for submission review.
 *
 * To switch provider: add an entry below (any OpenAI-compatible API works), put its
 * key in the env, and set AI_PROVIDER. To switch only the model, set AI_MODEL.
 */
interface AiProvider {
  /** OpenAI-compatible base URL — `/chat/completions` is appended. */
  baseUrl: string
  /** Name of the env variable holding this provider's key. */
  apiKeyEnv: string
  defaultModel: string
}

const AI_PROVIDERS: Record<string, AiProvider> = {
  vikey: {
    baseUrl: 'https://api.vikey.ai/v1',
    apiKeyEnv: 'VIKEY_API_KEY',
    defaultModel: 'openai/gpt-6-luna',
  },
}

const DEFAULT_PROVIDER = 'vikey'

/**
 * off    — AI is never called; every submission waits for an admin.
 * shadow — AI records its decision, but every submission still waits for an admin.
 * on     — AI approval publishes the submission immediately.
 */
export type AiReviewMode = 'off' | 'shadow' | 'on'

/** Written to `latest_editor` when a submission is published without an admin. */
export const AI_EDITOR = 'InfaQRIS AI'

export const AI_TIMEOUT_MS = 10_000

/** AI approvals allowed per contributor in any 24-hour window. */
export const AI_DAILY_APPROVAL_LIMIT = 5

export function getAiReviewMode(): AiReviewMode {
  const mode = process.env.AI_REVIEW_MODE?.trim().toLowerCase()
  // Anything unrecognised falls back to manual review, never to auto-approval.
  return mode === 'on' || mode === 'shadow' ? mode : 'off'
}

export function shouldNotifyAiApprovals(): boolean {
  return process.env.AI_NOTIFY_APPROVED?.trim().toLowerCase() !== 'false'
}

export function getAiConfig() {
  const name = process.env.AI_PROVIDER?.trim() || DEFAULT_PROVIDER
  const provider = AI_PROVIDERS[name]
  if (!provider) throw new Error(`Unknown AI_PROVIDER "${name}"`)

  const apiKey = process.env[provider.apiKeyEnv]?.trim()
  if (!apiKey) throw new Error(`${provider.apiKeyEnv} not configured`)

  return {
    provider: name,
    baseUrl: provider.baseUrl,
    apiKey,
    model: process.env.AI_MODEL?.trim() || provider.defaultModel,
  }
}
