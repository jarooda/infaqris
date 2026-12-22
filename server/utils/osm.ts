/** A mosque must be this close to the pin to count as the submitted one. */
export const MOSQUE_RADIUS_METERS = 150
/** Searched wider than that, so a manual review can be told what the nearest mosque is. */
const SEARCH_RADIUS_KM = 1
const OSM_TIMEOUT_MS = 6_000
const METERS_PER_DEGREE = 111_320
// Tells Photon which app is calling, so they can reach us instead of just blocking it.
const USER_AGENT = 'InfaQRIS/1.0 (https://infaqris.jaluwibowo.id)'

export interface NearbyPlace {
  name: string
  /** False when the name doesn't reveal the religion, e.g. just "Istiqomah". */
  confirmedMosque: boolean
  distanceMeters: number
  /** City, regency and province only — Photon's districts are often wrong. */
  address: string
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: {
    name?: string
    city?: string
    county?: string
    state?: string
    /** [west, north, east, south] — absent for places mapped as a single point */
    extent?: [number, number, number, number]
  }
}

export function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  // Flat-earth approximation — accurate to well under a metre at these distances.
  const dLat = (a.latitude - b.latitude) * METERS_PER_DEGREE
  const dLng =
    (a.longitude - b.longitude) * METERS_PER_DEGREE * Math.cos((a.latitude * Math.PI) / 180)
  return Math.hypot(dLat, dLng)
}

// Photon returns every place of worship and no religion tag, so go by name.
const MOSQUE_NAME =
  /\b(masjid|mesjid|mosque|mushol+a|mushal+a|musol+a|musal+a|surau|langgar|menasah|meunasah)\b/i
const OTHER_RELIGION_NAME =
  /\b(gereja|gereka|church|chapel|kapel|katedral|cathedral|kristen|kristus|katolik|catholic|paroki|bethel|pantekosta|advent|hkbp|gbi|gki|gkj|gkjtu|gpib|gpdi|gpiai|pura|vihara|wihara|kelenteng|klenteng|temple|kuil)\b/i

/**
 * Mosques, and places of worship that could be one, on OpenStreetMap around a pin,
 * nearest first. Throws if the lookup fails, so callers can tell "no mosque here"
 * apart from "could not check".
 *
 * Uses Photon because Nominatim's bounded search misses most mosques at this scale.
 */
export async function findNearbyPlaces(
  latitude: number,
  longitude: number,
): Promise<NearbyPlace[]> {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    radius: String(SEARCH_RADIUS_KM),
    limit: '50',
    osm_tag: 'amenity:place_of_worship',
  })

  const res = await fetch(`https://photon.komoot.io/reverse?${params}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(OSM_TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`Photon request failed with HTTP ${res.status}`)

  const { features } = (await res.json()) as { features: PhotonFeature[] }
  return features
    .filter(({ properties }) => properties.name && !OTHER_RELIGION_NAME.test(properties.name))
    .map(({ geometry, properties }) => {
      // Measure to the building's edge, not its centre — large mosques span 100 m+.
      const [lng, lat] = geometry.coordinates
      const [west, north, east, south] = properties.extent ?? [lng, lat, lng, lat]
      const nearest = {
        latitude: Math.min(Math.max(latitude, south), north),
        longitude: Math.min(Math.max(longitude, west), east),
      }
      const { city, county, state } = properties
      return {
        name: properties.name!,
        confirmedMosque: MOSQUE_NAME.test(properties.name!),
        distanceMeters: Math.round(distanceMeters({ latitude, longitude }, nearest)),
        address: [city, county, state].filter(Boolean).join(', '),
      }
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
}
