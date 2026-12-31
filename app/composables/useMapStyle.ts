export type MapStyle = 'osm' | 'satellite' | 'dark'

export interface TileConfig {
  url: string
  attribution: string
  maxZoom: number
  subdomains?: string
  className?: string
}

export const MAP_TILE_CONFIGS: Record<MapStyle, TileConfig> = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    subdomains: 'abc',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
    maxZoom: 19,
  },
  dark: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    subdomains: 'abc',
    className: 'map-tiles-dark',
  },
}

// Shared by MapView and LocationPicker for the layer switcher
export const MAP_STYLE_OPTIONS: { key: MapStyle; icon: string }[] = [
  { key: 'osm', icon: 'material-symbols:map' },
  { key: 'satellite', icon: 'material-symbols:satellite-alt' },
  { key: 'dark', icon: 'material-symbols:dark-mode' },
]

export const useMapStyle = () => {
  const { isDark } = useTheme()
  const picked = useState<MapStyle | null>('map_style', () => null)
  const style = computed<MapStyle>(() => picked.value ?? (isDark.value ? 'dark' : 'osm'))

  function setStyle(s: MapStyle) {
    picked.value = s
    if (import.meta.client) {
      localStorage.setItem('map_style', s)
    }
  }

  function init() {
    if (import.meta.client) {
      const saved = localStorage.getItem('map_style') as MapStyle | null
      if (saved === 'osm' || saved === 'satellite' || saved === 'dark') {
        picked.value = saved
      }
    }
  }

  return { style, setStyle, init }
}
