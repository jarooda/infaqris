export interface QrisLocation {
  id: string
  name: string
  description: string
  latitude: number
  longitude: number
  qris: string
  created_at: string
  modified_at: string
  creator: string
  latest_editor: string
  status: string
}

export type LocationInput = Pick<
  QrisLocation,
  'name' | 'description' | 'latitude' | 'longitude' | 'qris'
>

/** Response of /api/admin/ai. */
export interface AiSettings {
  mode: 'off' | 'shadow' | 'on'
  provider: string
  model: string
  dailyLimit: number
  notifyApprovals: boolean
  /** Set when the provider or its key is misconfigured. */
  error: string
}
