import type { QrisLocation, LocationInput } from '~/types'
import {
  type LocalLocation,
  dbGetAllLocations,
  dbPutLocation,
  dbPutAllLocations,
  dbDeleteLocation,
  dbEnqueueOp,
  dbDequeueOp,
} from '~/utils/db'

// Module-level shared state — all composable calls share the same refs
const locations = ref<LocalLocation[]>([])
const pending = ref(true)
const loadError = ref(false)
const loaded = ref(false) // the server has answered at least once
let _loaded = false

async function loadFromCache() {
  if (!import.meta.client) return
  const cached = await dbGetAllLocations()
  const visible = cached.filter((l) => !l._deleted)
  if (visible.length) {
    locations.value = visible
  }
}

async function fetchFromServer() {
  const { isAdmin } = useAuth()
  try {
    // Admins additionally see other users' pending submissions (status 2) on the map;
    // the public endpoint only returns active (status 1) locations.
    const fresh = isAdmin.value
      ? (await $fetch<QrisLocation[]>('/api/admin/locations')).filter(
          (l) => l.status === '1' || l.status === '2',
        )
      : await $fetch<QrisLocation[]>('/api/locations')
    await dbPutAllLocations(fresh)
    // Merge: keep local pending/deleted entries, replace everything else
    const pendingIds = new Set(
      locations.value.filter((l) => l._pending || l._deleted).map((l) => l.id),
    )
    const merged = [
      ...fresh.filter((l) => !pendingIds.has(l.id)),
      ...locations.value.filter((l) => pendingIds.has(l.id)),
    ]
    locations.value = merged
    loadError.value = false
    loaded.value = true
  } catch {
    // Offline — keep cached data as-is
    loadError.value = true
  }
}

async function initLocations() {
  if (!import.meta.client || _loaded) return
  _loaded = true
  pending.value = true
  await loadFromCache()
  if (locations.value.length) pending.value = false
  await fetchFromServer()
  pending.value = false

  // Auth resolves after the initial fetch; once we know the user is an admin,
  // refetch so their view includes other users' pending submissions.
  const { isAdmin } = useAuth()
  watch(isAdmin, (admin) => {
    if (admin) fetchFromServer()
  })
}

export const useLocations = () => {
  if (import.meta.client && !_loaded) {
    initLocations()
  }

  async function addLocation(data: LocationInput, turnstileToken?: string): Promise<LocalLocation> {
    const { isOnline } = useNetworkStatus()
    const tempId = 'local_' + crypto.randomUUID()
    const now = new Date().toISOString()

    const optimistic: LocalLocation = {
      id: tempId,
      ...data,
      created_at: now,
      modified_at: '',
      creator: '',
      latest_editor: '',
      status: '1',
      _pending: true,
    }

    // Apply optimistically
    await dbPutLocation(optimistic)
    locations.value = [...locations.value, optimistic]

    const opId = await dbEnqueueOp({
      type: 'create',
      payload: data,
      targetId: tempId,
      tempId,
      createdAt: Date.now(),
    })

    if (isOnline.value) {
      try {
        const result = await $fetch<QrisLocation>('/api/locations', {
          method: 'POST',
          body: turnstileToken ? { ...data, turnstileToken } : data,
        })
        // Replace temp entry with real server entry
        await dbDeleteLocation(tempId)
        await dbPutLocation(result as LocalLocation)
        locations.value = locations.value.map((l) =>
          l.id === tempId ? (result as LocalLocation) : l,
        )
        await dbDequeueOp(opId)
        return result as LocalLocation
      } catch (e) {
        if (isRejected(e)) {
          await dbDequeueOp(opId)
          await dbDeleteLocation(tempId)
          locations.value = locations.value.filter((l) => l.id !== tempId)
          throw e
        }
        // Will sync later
      }
    }

    return optimistic
  }

  async function updateLocation(
    id: string,
    data: LocationInput,
    turnstileToken?: string,
  ): Promise<LocalLocation> {
    const { isOnline } = useNetworkStatus()

    // Apply optimistically
    const existing = locations.value.find((l) => l.id === id)
    const optimistic: LocalLocation = {
      ...(existing ?? ({} as LocalLocation)),
      ...data,
      id,
      _pending: true,
    }
    await dbPutLocation(optimistic)
    locations.value = locations.value.map((l) => (l.id === id ? optimistic : l))

    const opId = await dbEnqueueOp({
      type: 'update',
      payload: data,
      targetId: id,
      createdAt: Date.now(),
    })

    if (isOnline.value) {
      try {
        const result = await $fetch<QrisLocation>(`/api/locations/${id}`, {
          method: 'PUT',
          body: turnstileToken ? { ...data, turnstileToken } : data,
        })
        const updated = { ...(result as LocalLocation), _pending: false }
        await dbPutLocation(updated)
        locations.value = locations.value.map((l) => (l.id === id ? updated : l))
        await dbDequeueOp(opId)
        return updated
      } catch (e) {
        if (isRejected(e)) {
          await dbDequeueOp(opId)
          if (existing) {
            await dbPutLocation({ ...existing })
            locations.value = locations.value.map((l) => (l.id === id ? existing : l))
          }
          throw e
        }
        // Will sync later
      }
    }

    return optimistic
  }

  async function deleteLocation(id: string): Promise<void> {
    const { isOnline } = useNetworkStatus()

    // Apply optimistically — hide from UI immediately
    const existing = locations.value.find((l) => l.id === id)
    if (existing) {
      await dbPutLocation({ ...existing, _deleted: true })
    }
    locations.value = locations.value.filter((l) => l.id !== id)

    const opId = await dbEnqueueOp({
      type: 'delete',
      targetId: id,
      createdAt: Date.now(),
    })

    if (isOnline.value) {
      try {
        await $fetch(`/api/locations/${id}`, { method: 'DELETE' })
        await dbDeleteLocation(id)
        await dbDequeueOp(opId)
      } catch (e) {
        if (isRejected(e)) {
          await dbDequeueOp(opId)
          if (existing) {
            await dbPutLocation({ ...existing })
            locations.value = [...locations.value, existing]
          }
          throw e
        }
        // Will sync later
      }
    }
  }

  async function refresh() {
    await fetchFromServer()
  }

  return {
    locations,
    pending,
    loadError,
    loaded,
    addLocation,
    updateLocation,
    deleteLocation,
    refresh,
  }
}
