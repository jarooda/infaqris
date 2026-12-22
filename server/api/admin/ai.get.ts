import { requireAdmin } from '../../utils/admin'
import {
  AI_DAILY_APPROVAL_LIMIT,
  getAiConfig,
  getAiReviewMode,
  shouldNotifyAiApprovals,
} from '../../utils/aiConfig'

/** Current AI review settings for the admin page. Never includes the API key. */
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  await requireAdmin(event)

  const settings = {
    mode: getAiReviewMode(),
    dailyLimit: AI_DAILY_APPROVAL_LIMIT,
    notifyApprovals: shouldNotifyAiApprovals(),
  }
  try {
    const { provider, model } = getAiConfig()
    return { ...settings, provider, model, error: '' }
  } catch (err) {
    return { ...settings, provider: '', model: '', error: (err as Error).message }
  }
})
