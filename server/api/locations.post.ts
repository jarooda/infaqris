import { addLocation, getAdminLocations } from '../utils/sheets'
import { requireAuth } from '../utils/auth'
import { isAdminEmail } from '../utils/admin'
import { requireTurnstile } from '../utils/turnstile'
import { AI_EDITOR, shouldNotifyAiApprovals } from '../utils/aiConfig'
import { reviewSubmission } from '../utils/review'
import {
  sendAdminReviewNotification,
  sendLocationApprovedNotification,
  sendSubmissionConfirmation,
} from '../utils/mailer'

export default defineEventHandler(async (event) => {
  const email = await requireAuth(event)
  const body = await readBody(event)

  // Mandatory human verification — a session cookie alone can't write.
  await requireTurnstile(body?.turnstileToken)

  if (!body?.name?.trim()) throw createError({ statusCode: 400, message: 'Name is required' })
  if (body.name.trim().length > 100)
    throw createError({ statusCode: 400, message: 'Name must be 100 characters or fewer' })
  if ((body.description?.trim() ?? '').length > 100)
    throw createError({ statusCode: 400, message: 'Description must be 100 characters or fewer' })
  if (!body?.qris?.trim())
    throw createError({ statusCode: 400, message: 'QRIS string is required' })
  if (typeof body.latitude !== 'number' || typeof body.longitude !== 'number')
    throw createError({ statusCode: 400, message: 'Valid location is required' })

  const latitude = Math.max(-90, Math.min(90, body.latitude))
  const longitude = Math.max(-180, Math.min(180, body.longitude))

  const submission = {
    name: body.name.trim(),
    description: body.description?.trim() ?? '',
    latitude,
    longitude,
    qris: body.qris.trim(),
    creator: email,
  }

  // Admin submissions are auto-approved — no review or emails needed.
  if (await isAdminEmail(email)) return await addLocation({ ...submission, status: '1' })

  const review = await reviewSubmission(submission, getAdminLocations)

  const location = await addLocation({
    ...submission,
    status: review.approved ? '1' : '2',
    latestEditor: review.approved ? AI_EDITOR : '',
    ai: review.decision
      ? { decision: review.decision, reasons: review.reasons, model: review.model }
      : undefined,
  })

  // Await before returning — on Vercel serverless the function is terminated
  // as soon as the response is sent, so fire-and-forget never completes.
  const logFailure = (label: string) => (err: unknown) =>
    console.error(`[mailer] Failed to send ${label}:`, err)

  if (review.approved) {
    await Promise.all([
      sendLocationApprovedNotification(location).catch(logFailure('approval notification')),
      shouldNotifyAiApprovals()
        ? sendAdminReviewNotification(location, review).catch(logFailure('notification'))
        : undefined,
    ])
  } else {
    await Promise.all([
      sendAdminReviewNotification(location, review).catch(logFailure('notification')),
      sendSubmissionConfirmation({ name: location.name, creator: location.creator }).catch(
        logFailure('confirmation'),
      ),
    ])
  }

  return location
})
