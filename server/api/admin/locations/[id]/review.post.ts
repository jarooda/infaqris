import { requireAdmin } from '../../../../utils/admin'
import { AI_EDITOR, getAiReviewMode } from '../../../../utils/aiConfig'
import { sendLocationApprovedNotification } from '../../../../utils/mailer'
import { reviewSubmission } from '../../../../utils/review'
import { getAdminLocations, saveAiReview } from '../../../../utils/sheets'

/** Runs the AI review again on a pending submission, e.g. after a timeout. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID is required' })

  if (getAiReviewMode() === 'off')
    throw createError({ statusCode: 409, message: 'Review AI sedang nonaktif (AI_REVIEW_MODE).' })

  const findPending = async () => {
    const all = await getAdminLocations()
    const location = all.find((l) => l.id === id)
    if (!location) throw createError({ statusCode: 404, message: 'Location not found' })
    if (location.status !== '2')
      throw createError({ statusCode: 409, message: 'Submission ini sudah tidak pending.' })
    return { all, location }
  }

  const { all, location } = await findPending()
  // Leave the submission itself out, or it would count as its own duplicate.
  const others = all.filter((l) => l.id !== id)
  const review = await reviewSubmission(location, async () => others)

  // The review takes several seconds — don't overwrite a decision an admin made meanwhile.
  await findPending()

  const ai = {
    decision: review.decision ?? 'review',
    reasons: review.reasons,
    model: review.model,
  }
  const saved = await saveAiReview(id, ai, review.approved ? AI_EDITOR : undefined)

  if (review.approved) {
    await sendLocationApprovedNotification(location).catch((err) =>
      console.error('[mailer] Failed to send approval notification:', err),
    )
  }

  return saved
})
