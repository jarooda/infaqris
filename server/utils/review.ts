import { hasValidQrisCrc, isMccMismatch, parseQris } from '#shared/utils/parseQris'
import { askAiReview } from './aiClient'
import { AI_DAILY_APPROVAL_LIMIT, getAiReviewMode } from './aiConfig'
import { distanceMeters, findNearbyPlaces, MOSQUE_RADIUS_METERS, type NearbyPlace } from './osm'
import type { Location } from './sheets'

const SAME_PLACE_METERS = 50
const DAY_MS = 24 * 60 * 60 * 1000

export interface ReviewInput {
  name: string
  description: string
  latitude: number
  longitude: number
  qris: string
  creator: string
}

export interface ReviewResult {
  /** True only when the submission may be published without an admin. */
  approved: boolean
  /** AI decision to record, or null when AI review is off. */
  decision: 'approve' | 'review' | null
  reasons: string[]
  /** Empty when the AI was not consulted. */
  model: string
}

/** Rules that must all pass before the AI is asked. Returns the problems found. */
export function checkSubmission(
  input: ReviewInput,
  existing: Location[],
  now = Date.now(),
): string[] {
  const problems: string[] = []
  const info = parseQris(input.qris)

  if (!info || !hasValidQrisCrc(input.qris)) {
    problems.push('QRIS tidak valid (format atau checksum salah).')
  }
  if (info) {
    if (info.type !== 'static' || info.amount) problems.push('QRIS bukan QRIS statis.')
    if (!info.merchantId) problems.push('QRIS tidak memiliki NMID.')
    if (!info.mcc || isMccMismatch(info.mcc)) {
      const label = info.mccLabel ? ` (${info.mccLabel})` : ''
      problems.push(`MCC bukan kategori keagamaan: ${info.mcc ?? 'kosong'}${label}.`)
    }
  }

  // Includes rejected rows, so a rejected QRIS can't be resubmitted into approval.
  const duplicate = existing.find((loc) => {
    if (loc.qris.trim() === input.qris) return true
    return !!info?.merchantId && parseQris(loc.qris)?.merchantId === info.merchantId
  })
  if (duplicate) {
    const state = { '0': 'ditolak', '1': 'aktif', '2': 'pending' }[duplicate.status] ?? '?'
    problems.push(`QRIS/NMID sudah pernah dikirim: "${duplicate.name}" (${state}).`)
  }

  const neighbour = existing.find(
    (loc) =>
      loc !== duplicate && loc.status === '1' && distanceMeters(input, loc) <= SAME_PLACE_METERS,
  )
  if (neighbour) {
    problems.push(`Sudah ada QRIS lain di lokasi yang sama: "${neighbour.name}".`)
  }

  const recentApprovals = existing.filter(
    (loc) =>
      loc.creator.toLowerCase() === input.creator.toLowerCase() &&
      loc.ai_decision === 'approve' &&
      now - new Date(loc.created_at).getTime() < DAY_MS,
  )
  if (recentApprovals.length >= AI_DAILY_APPROVAL_LIMIT) {
    problems.push(
      `Kontributor sudah mencapai batas ${AI_DAILY_APPROVAL_LIMIT} persetujuan AI/hari.`,
    )
  }

  return problems
}

function describeMissingMosque(places: NearbyPlace[]): string {
  const nearest = places.find((p) => p.confirmedMosque)
  const detail = nearest
    ? `terdekat: ${nearest.name}, ${nearest.distanceMeters} m`
    : 'tidak ada juga dalam 1 km'
  return `Tidak ada masjid/mushola di OpenStreetMap dalam ${MOSQUE_RADIUS_METERS} m (${detail}) — cek di Google Maps.`
}

/**
 * Decides whether a submission can skip manual moderation. Never throws and never
 * rejects: any failure along the way leaves the submission waiting for an admin.
 */
export async function reviewSubmission(
  input: ReviewInput,
  loadExisting: () => Promise<Location[]>,
): Promise<ReviewResult> {
  const mode = getAiReviewMode()
  const needsReview = (reasons: string[], model = ''): ReviewResult => ({
    approved: false,
    decision: mode === 'off' ? null : 'review',
    reasons,
    model,
  })

  const [existing, places] = await Promise.allSettled([
    loadExisting(),
    findNearbyPlaces(input.latitude, input.longitude),
  ])

  const problems: string[] = []
  if (existing.status === 'fulfilled') {
    problems.push(...checkSubmission(input, existing.value))
  } else {
    console.error('[review] Failed to load existing locations:', existing.reason)
    problems.push('Gagal memeriksa duplikat.')
  }

  let nearby: NearbyPlace[] = []
  if (places.status === 'fulfilled') {
    nearby = places.value.filter((p) => p.distanceMeters <= MOSQUE_RADIUS_METERS)
    if (!nearby.length) problems.push(describeMissingMosque(places.value))
  } else {
    console.error('[review] OpenStreetMap lookup failed:', places.reason)
    problems.push('Gagal memeriksa lokasi di OpenStreetMap — cek di Google Maps.')
  }

  const info = parseQris(input.qris)
  if (problems.length || !info) return needsReview(problems)
  if (mode === 'off') return needsReview(['Semua pemeriksaan otomatis lolos. Review AI nonaktif.'])

  try {
    const verdict = await askAiReview({
      submittedName: input.name,
      description: input.description,
      qrisMerchantName: info.merchantName,
      qrisCity: info.city,
      mapPlaces: nearby.slice(0, 5).map(({ name, confirmedMosque, distanceMeters }) => ({
        name,
        confirmedMosque,
        distanceMeters,
      })),
      mapAddress: nearby[0]!.address,
    })
    if (verdict.decision !== 'approve') return needsReview(verdict.reasons, verdict.model)
    return {
      approved: mode === 'on',
      decision: 'approve',
      reasons: verdict.reasons,
      model: verdict.model,
    }
  } catch (err) {
    console.error('[review] AI review failed:', err)
    return needsReview(['Review AI gagal — perlu dicek manual.'])
  }
}
