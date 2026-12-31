<template>
  <div class="flex flex-col h-full bg-(--surface-card) overflow-hidden">
    <!-- Offline banner -->
    <Banner v-if="!isOnline" tone="warning">
      <template #icon><Icon name="material-symbols:wifi-off" /></template>
      {{ $t('list.offline') }}
    </Banner>

    <div class="p-4 border-b border-(--border-subtle)">
      <!-- Title + controls row -->
      <div class="flex items-start justify-between gap-2 mb-3">
        <div class="flex items-center gap-2 min-w-0">
          <img
            src="/android-chrome-192x192.png"
            alt="InfaQRIS"
            class="w-8 h-8 rounded-lg shrink-0"
          />
          <div class="min-w-0">
            <h1 class="text-base font-bold text-(--text-primary) leading-tight">InfaQRIS</h1>
            <p class="text-xs text-(--text-tertiary) italic">Scan. Give. Berkah.</p>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <!-- Pending sync indicator -->
          <Badge
            v-if="pendingCount > 0 || syncing"
            color="warning"
            :title="syncing ? $t('list.syncing') : $t('list.pendingSync', { count: pendingCount })"
          >
            <template #icon>
              <Icon
                :name="syncing ? 'material-symbols:sync' : 'material-symbols:cloud-off'"
                :class="{ 'animate-spin': syncing }"
              />
            </template>
            <span v-if="!syncing && pendingCount > 0">{{ pendingCount }}</span>
          </Badge>
          <!-- Signed in: theme, install, and sign out live inside the avatar popover -->
          <template v-if="user">
            <UserMenuPopover
              :user="user"
              :is-admin="isAdmin"
              :is-dark="isDark"
              :can-install="canInstall"
              @toggle-theme="toggleTheme"
              @install="installPwa"
              @logout="confirmLogoutOpen = true"
            />
          </template>
          <!-- Not signed in: no popover to house them, so keep them in the header -->
          <template v-else>
            <LanguageToggle />
            <IconButton
              v-if="canInstall"
              size="sm"
              :title="$t('common.install')"
              @click="installPwa"
            >
              <Icon name="material-symbols:install-mobile" />
            </IconButton>
            <IconButton
              size="sm"
              :title="isDark ? $t('common.lightMode') : $t('common.darkMode')"
              @click="toggleTheme"
            >
              <Icon :name="isDark ? 'material-symbols:light-mode' : 'material-symbols:dark-mode'" />
            </IconButton>
            <IconButton
              size="sm"
              :disabled="!isOnline"
              :title="isOnline ? $t('list.signIn') : $t('list.signInOffline')"
              @click="isOnline && emit('login')"
            >
              <Icon name="material-symbols:login" />
            </IconButton>
          </template>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <Input v-model="search" type="text" :placeholder="$t('list.search')" class="flex-1 min-w-0">
          <template #icon><Icon name="material-symbols:search" /></template>
        </Input>
        <DropdownMenu align="end">
          <template #trigger>
            <IconButton
              :variant="effectiveSort !== 'default' ? 'secondary' : 'ghost'"
              :title="$t('list.sortBy', { sort: $t(`sort.${effectiveSort}`) })"
            >
              <Icon name="material-symbols:sort" />
            </IconButton>
          </template>
          <DropdownMenuItem
            v-for="opt in sortOptions"
            :key="opt.value"
            @select="sortOptionClicked(opt)"
          >
            <template #icon><Icon :name="opt.icon" /></template>
            {{ $t(`sort.${opt.value}`) }}
            <Icon
              v-if="effectiveSort === opt.value"
              name="material-symbols:check"
              class="ml-auto"
            />
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
      <Button
        :variant="effectiveSort === 'distance' ? 'primary' : 'secondary'"
        size="sm"
        full-width
        class="mt-2"
        :disabled="locating"
        :aria-pressed="effectiveSort === 'distance'"
        @click="effectiveSort === 'distance' ? setSort('default') : emit('nearest')"
      >
        <template #icon>
          <Icon
            :name="locating ? 'material-symbols:progress-activity' : 'material-symbols:near-me'"
            :class="{ 'animate-spin': locating }"
          />
        </template>
        {{ locating ? $t('map.locating') : $t('sort.distance') }}
      </Button>
    </div>

    <div class="flex-1 min-h-0 overflow-y-auto p-3 pb-16 md:pb-3 space-y-2">
      <template v-if="pending">
        <Skeleton v-for="n in 5" :key="n" variant="rect" :height="80" :radius="16" />
      </template>

      <template v-else-if="filtered.length">
        <LocationCard
          v-for="loc in filtered"
          :key="loc.id"
          :location="loc"
          :selected="selectedId === loc.id"
          :user-center="userCenter"
          @click="select(loc)"
        />
      </template>

      <EmptyState
        v-else-if="loadError && !locations.length"
        :title="$t('list.loadFailedTitle')"
        :description="$t('list.loadFailedDescription')"
      >
        <template #icon><Icon name="material-symbols:cloud-off" /></template>
        <template #actions>
          <Button variant="secondary" size="sm" :disabled="retrying" @click="retry">
            {{ $t('list.retry') }}
          </Button>
        </template>
      </EmptyState>

      <EmptyState v-else :title="$t('list.emptyTitle')" :description="$t('list.emptyDescription')">
        <template #icon><Icon name="material-symbols:map" /></template>
      </EmptyState>
    </div>

    <div
      class="pl-4 pr-24 md:pr-4 py-2 border-t border-(--border-subtle) text-xs text-(--text-tertiary) flex flex-wrap items-center justify-between gap-x-2"
    >
      <span>{{ $t('list.count', { shown: filtered.length, total: locations?.length ?? 0 }) }}</span>
      <div class="flex items-center gap-2 shrink-0">
        <NuxtLink to="/faq" class="hover:text-(--accent) transition-colors">FAQ</NuxtLink>
        <span>·</span>
        <span
          >© {{ year }}
          <a
            href="https://jaluwibowo.id"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-(--accent) transition-colors"
            >Jalu Wibowo Aji</a
          ></span
        >
      </div>
    </div>

    <Dialog
      :open="confirmLogoutOpen"
      :title="$t('list.signOutTitle')"
      :description="$t('list.signOutDescription')"
      size="sm"
      @close="confirmLogoutOpen = false"
    >
      <template #footer>
        <Button variant="ghost" size="sm" @click="confirmLogoutOpen = false">{{
          $t('common.cancel')
        }}</Button>
        <Button variant="danger" size="sm" @click="handleLogout">{{ $t('common.signOut') }}</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import type { QrisLocation } from '~/types'
import type { SortBy } from '~/composables/useSortPreference'
import { IconButton } from '~/components/ui/icon-button'
import { Badge } from '~/components/ui/badge'
import { Input } from '~/components/ui/input'
import { Banner } from '~/components/ui/banner'
import { Skeleton } from '~/components/ui/skeleton'
import { EmptyState } from '~/components/ui/empty-state'
import { DropdownMenu, DropdownMenuItem } from '~/components/ui/dropdown-menu'
import { Dialog } from '~/components/ui/dialog'
import { Button } from '~/components/ui/button'

const props = defineProps<{
  userCenter: { lat: number; lng: number } | null
  locating: boolean
}>()
const selectedId = defineModel<string | null>('selectedId')
const emit = defineEmits<{ login: []; nearest: [] }>()

const { locations, pending, loadError, refresh } = useLocations()
const { user, isAdmin, logout } = useAuth()
const { isDark, toggle: toggleTheme } = useTheme()
const { canInstall, install: installPwa } = useInstallPwa()
const { isOnline } = useNetworkStatus()
const { pendingCount, syncing } = useSync()
const { sortBy, setSort, init: initSort } = useSortPreference()

const search = ref('')
const year = new Date().getFullYear()

const sortOptions: { value: SortBy; icon: string }[] = [
  { value: 'default', icon: 'material-symbols:format-list-numbered' },
  { value: 'alpha', icon: 'material-symbols:sort-by-alpha' },
  { value: 'distance', icon: 'material-symbols:near-me' },
]

function sortOptionClicked(opt: (typeof sortOptions)[number]) {
  if (opt.value === 'distance') emit('nearest')
  else setSort(opt.value)
}

// 'distance' needs the user's location — if it's unavailable, fall back to
// 'default' for display/sorting while keeping the saved preference intact so it
// re-activates automatically once geolocation arrives.
const effectiveSort = computed<SortBy>(() =>
  sortBy.value === 'distance' && !props.userCenter ? 'default' : sortBy.value,
)

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  let list = locations.value ?? []
  if (q) {
    list = list.filter(
      (loc) => loc.name.toLowerCase().includes(q) || loc.description.toLowerCase().includes(q),
    )
  }
  if (effectiveSort.value === 'alpha') {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  } else if (effectiveSort.value === 'distance' && props.userCenter) {
    const { lat, lng } = props.userCenter
    list = [...list].sort(
      (a, b) =>
        haversineKm(lat, lng, a.latitude, a.longitude) -
        haversineKm(lat, lng, b.latitude, b.longitude),
    )
  }
  return list
})

const retrying = ref(false)
async function retry() {
  retrying.value = true
  await refresh()
  retrying.value = false
}

function select(loc: QrisLocation) {
  selectedId.value = loc.id
}

const confirmLogoutOpen = ref(false)
const { t } = useI18n()
useModalFocus(
  () => confirmLogoutOpen.value,
  () => t('list.signOutTitle'),
)

async function handleLogout() {
  confirmLogoutOpen.value = false
  await logout()
}

// Scroll selected card into view when selection changes
watch(selectedId, async (id) => {
  if (!id) return
  await nextTick()
  document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
})

onMounted(() => initSort())
</script>
