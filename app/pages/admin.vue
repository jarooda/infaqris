<template>
  <div class="min-h-dvh bg-(--bg-app)">
    <!-- Header -->
    <div class="sticky top-0 z-10 bg-(--surface-card) border-b border-(--border-default) shadow-sm">
      <div class="max-w-350 mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <NuxtLink
            to="/"
            class="p-1.5 rounded-lg text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--surface-hover) transition-colors"
            :title="$t('common.backToMap')"
          >
            <Icon name="material-symbols:arrow-back" class="w-5 h-5" />
          </NuxtLink>
          <div>
            <h1 class="text-base font-bold text-(--text-primary) leading-tight">
              {{ $t('admin.title') }}
            </h1>
            <p class="text-xs text-(--text-tertiary)">{{ user?.email }}</p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <AiSettingsPopover :settings="aiSettings" />
          <LanguageToggle />
          <IconButton
            size="sm"
            :title="isDark ? $t('common.lightMode') : $t('common.darkMode')"
            @click="toggleTheme"
          >
            <Icon :name="isDark ? 'material-symbols:light-mode' : 'material-symbols:dark-mode'" />
          </IconButton>
          <IconButton size="sm" :title="$t('admin.refresh')" :disabled="pending" @click="refresh">
            <Icon name="material-symbols:refresh" :class="{ 'animate-spin': pending }" />
          </IconButton>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="max-w-350 mx-auto px-4 pt-4 pb-3 flex flex-wrap gap-3 items-center">
      <Input v-model="search" type="text" :placeholder="$t('admin.search')" class="flex-1 min-w-60">
        <template #icon><Icon name="material-symbols:search" /></template>
      </Input>
      <div class="admin-tabs-scroll w-full min-w-0 overflow-x-auto sm:w-auto">
        <Tabs v-model="statusFilter" :items="tabItems" variant="pill" />
      </div>
    </div>

    <!-- Table -->
    <div class="max-w-350 mx-auto px-4 pb-12">
      <div v-if="error" class="py-16 text-center">
        <p class="text-sm text-(--danger-text)">
          {{ $t('admin.loadFailed') }}
        </p>
      </div>
      <div v-else-if="pending" class="py-16 text-center text-sm text-(--text-tertiary)">
        {{ $t('admin.loading') }}
      </div>
      <EmptyState
        v-else-if="filtered.length === 0"
        :title="$t('admin.emptyTitle')"
        :description="$t('admin.emptyDescription')"
      >
        <template #icon><Icon name="material-symbols:search-off" /></template>
      </EmptyState>

      <template v-else>
        <Table density="compact" sticky-header>
          <TableHead>
            <TableRow>
              <TableHeaderCell>{{ $t('admin.columns.name') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.location') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.qris') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.contributor') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.time') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.status') }}</TableHeaderCell>
              <TableHeaderCell>{{ $t('admin.columns.actions') }}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow v-for="loc in paged" :key="loc.id">
              <!-- Nama -->
              <TableCell class="max-w-50">
                <div class="font-medium text-(--text-primary) truncate">{{ loc.name }}</div>
                <div class="text-xs text-(--text-tertiary) truncate mt-0.5">
                  {{ loc.description || '—' }}
                </div>
              </TableCell>

              <!-- Lokasi -->
              <TableCell class="whitespace-nowrap">
                <a
                  :href="`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-xs text-(--accent) hover:underline"
                >
                  <Icon name="material-symbols:location-on" class="w-3.5 h-3.5 shrink-0" />
                  {{ loc.latitude.toFixed(5) }}, {{ loc.longitude.toFixed(5) }}
                </a>
              </TableCell>

              <!-- QRIS Info -->
              <TableCell class="max-w-55">
                <template v-if="loc._qris">
                  <div class="font-medium text-(--text-primary) truncate text-xs">
                    {{ loc._qris.merchantName }}
                  </div>
                  <div class="text-xs text-(--text-tertiary) truncate mt-0.5">
                    {{ loc._qris.city
                    }}<template v-if="loc._qris.postalCode"> · {{ loc._qris.postalCode }}</template>
                  </div>
                  <div class="text-xs text-(--text-tertiary) truncate">{{ loc._qris.bank }}</div>
                  <div
                    class="text-xs truncate mt-0.5"
                    :class="
                      isMccMismatch(loc._qris.mcc)
                        ? 'text-(--warning-text)'
                        : 'text-(--text-tertiary)'
                    "
                  >
                    <template v-if="loc._qris.mcc">
                      {{ loc._qris.mcc
                      }}<template v-if="loc._qris.mccLabel"> · {{ loc._qris.mccLabel }}</template>
                    </template>
                    <template v-else>—</template>
                  </div>
                </template>
                <span v-else class="text-xs text-(--text-disabled)">—</span>
              </TableCell>

              <!-- Kontributor -->
              <TableCell class="max-w-40">
                <div class="text-xs text-(--text-secondary) truncate">{{ loc.creator || '—' }}</div>
                <div
                  v-if="loc.latest_editor && loc.latest_editor !== loc.creator"
                  class="text-xs text-(--text-tertiary) truncate mt-0.5"
                >
                  {{ $t('admin.editedBy', { email: loc.latest_editor }) }}
                </div>
              </TableCell>

              <!-- Waktu -->
              <TableCell class="whitespace-nowrap">
                <div class="text-xs text-(--text-secondary)">{{ formatDate(loc.created_at) }}</div>
                <div v-if="loc.modified_at" class="text-xs text-(--text-tertiary) mt-0.5">
                  {{ $t('admin.modifiedAt', { date: formatDate(loc.modified_at) }) }}
                </div>
              </TableCell>

              <!-- Status -->
              <TableCell>
                <!-- Keyed because Badge only reads its color once -->
                <Badge :key="loc.status" :color="statusColor(loc.status)" pill>{{
                  statusLabel(loc.status)
                }}</Badge>
                <div v-if="loc.ai_decision">
                  <AiReviewPopover
                    :decision="loc.ai_decision"
                    :reasons="loc.ai_reasons"
                    :model="loc.ai_model"
                  />
                </div>
              </TableCell>

              <!-- Aksi -->
              <TableCell>
                <div class="flex items-center gap-2">
                  <template v-if="loc.status === '2'">
                    <Button
                      variant="primary"
                      size="sm"
                      :disabled="modalUpdating || reviewingId === loc.id"
                      @click="setStatus(loc, '1')"
                    >
                      {{ $t('admin.approve') }}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      :disabled="modalUpdating || reviewingId === loc.id"
                      @click="setStatus(loc, '0')"
                    >
                      {{ $t('admin.reject') }}
                    </Button>
                  </template>
                  <Button
                    v-if="loc.status === '2' && aiSettings && aiSettings.mode !== 'off'"
                    variant="secondary"
                    size="sm"
                    :disabled="!!reviewingId"
                    :title="$t('admin.checkAiHint')"
                    @click="reviewWithAi(loc)"
                  >
                    <Icon
                      v-if="reviewingId === loc.id"
                      name="material-symbols:progress-activity"
                      class="animate-spin"
                    />
                    {{ reviewingId === loc.id ? $t('admin.checking') : $t('admin.checkAi') }}
                  </Button>
                  <Button
                    v-if="loc.status !== '2'"
                    variant="secondary"
                    size="sm"
                    @click="openModal(loc)"
                  >
                    {{ $t('admin.changeStatus') }}
                  </Button>
                  <Button
                    v-if="loc.status === '0'"
                    variant="danger"
                    size="sm"
                    @click="openDeleteConfirm(loc)"
                  >
                    {{ $t('common.delete') }}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <Pagination
          v-model:page="page"
          class="mt-3"
          :page-count="pageCount"
          :total="filtered.length"
          :page-size="PAGE_SIZE"
          show-summary
        />
      </template>
    </div>

    <!-- Status drawer -->
    <Drawer
      :open="!!modalLoc"
      side="right"
      :size="400"
      :title="$t('admin.changeStatus')"
      :description="modalLoc?.name"
      @close="modalLoc = null"
    >
      <div v-if="modalLoc" class="space-y-2 pb-1">
        <button
          v-for="opt in modalOptions"
          :key="opt.value"
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-colors"
          :class="
            modalLoc.status === opt.value
              ? opt.activeClass
              : 'border-(--border-default) hover:border-(--border-strong) bg-(--surface-card)'
          "
          :disabled="modalUpdating"
          @click="setStatus(modalLoc, opt.value)"
        >
          <Icon :name="opt.icon" class="w-4 h-4 shrink-0" :class="opt.iconClass" />
          <div>
            <div class="text-sm font-semibold" :class="opt.labelClass">{{ $t(opt.label) }}</div>
            <div class="text-xs text-(--text-tertiary)">{{ $t(opt.description) }}</div>
          </div>
          <Icon
            v-if="modalLoc.status === opt.value"
            name="material-symbols:check-circle"
            class="w-4 h-4 ml-auto"
            :class="opt.iconClass"
          />
          <Icon
            v-if="modalUpdating && modalPending === opt.value"
            name="material-symbols:progress-activity"
            class="w-4 h-4 ml-auto animate-spin text-(--text-tertiary)"
          />
        </button>
      </div>
      <template #footer>
        <Button variant="ghost" @click="modalLoc = null">{{ $t('common.cancel') }}</Button>
      </template>
    </Drawer>

    <!-- Delete confirm modal -->
    <Dialog
      :open="!!deleteLoc"
      size="sm"
      :title="$t('admin.deleteTitle')"
      :description="deleteLoc?.name"
      :show-close="false"
      @close="deleteLoc = null"
    >
      <p class="text-sm text-(--text-secondary) pb-1">
        {{ $t('admin.deleteDescription') }}
      </p>
      <template #footer>
        <Button variant="secondary" :disabled="deleteDeleting" @click="deleteLoc = null">
          {{ $t('common.cancel') }}
        </Button>
        <Button variant="danger" :disabled="deleteDeleting" @click="confirmDelete">
          <Icon
            v-if="deleteDeleting"
            name="material-symbols:progress-activity"
            class="animate-spin"
          />
          <span v-else>{{ $t('common.delete') }}</span>
        </Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import type { AiSettings } from '~/types'
import { Dialog } from '~/components/ui/dialog'
import { Drawer } from '~/components/ui/drawer'
import { Input } from '~/components/ui/input'
import { Tabs } from '~/components/ui/tabs'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { IconButton } from '~/components/ui/icon-button'
import { EmptyState } from '~/components/ui/empty-state'
import { Pagination } from '~/components/ui/pagination'
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeaderCell,
  TableCell,
} from '~/components/ui/table'

definePageMeta({ middleware: 'admin' })

const { t, localeProperties } = useI18n()
const { user } = useAuth()
const { isDark, toggle: toggleTheme, init: initTheme } = useTheme()
const { show: showToast } = useToast()

interface AdminLocation {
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
  ai_decision: string
  ai_reasons: string
  ai_model: string
  _qris?: ReturnType<typeof parseQris>
}

const { data, pending, error, refresh } = await useFetch<AdminLocation[]>('/api/admin/locations', {
  transform: (rows) => rows.map((r) => ({ ...r, _qris: parseQris(r.qris) })),
})

const { data: aiSettings } = await useFetch<AiSettings>('/api/admin/ai')

const search = ref('')
const statusFilter = ref<string>('all')

const statusOptions = [
  { value: 'all', label: 'admin.status.all' },
  { value: '2', label: 'admin.status.pending' },
  { value: '1', label: 'admin.status.active' },
  { value: '0', label: 'admin.status.rejected' },
]

const counts = computed(() => {
  const all = data.value ?? []
  return {
    all: all.length,
    '0': all.filter((l) => l.status === '0').length,
    '1': all.filter((l) => l.status === '1').length,
    '2': all.filter((l) => l.status === '2').length,
  } as Record<string, number>
})

const tabItems = computed(() =>
  statusOptions.map((o) => ({ value: o.value, label: t(o.label), count: counts.value[o.value] })),
)

const filtered = computed(() => {
  let list = data.value ?? []
  if (statusFilter.value !== 'all') list = list.filter((l) => l.status === statusFilter.value)
  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.creator.toLowerCase().includes(q) ||
        l._qris?.merchantName.toLowerCase().includes(q) ||
        l._qris?.merchantId.toLowerCase().includes(q),
    )
  }
  // Newest nominations first, so the latest submissions land on page 1.
  return [...list].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
})

// Pagination
const PAGE_SIZE = 25
const page = ref(1)
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const paged = computed(() =>
  filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE),
)
// Reset to the first page whenever the result set changes
watch([search, statusFilter], () => {
  page.value = 1
})

// Modal
const modalLoc = ref<AdminLocation | null>(null)
useModalFocus(
  () => !!modalLoc.value,
  () => t('admin.changeStatus'),
)
const modalUpdating = ref(false)
const modalPending = ref<string | null>(null)

const modalOptions = [
  {
    value: '1',
    label: 'admin.approve',
    description: 'admin.approveHint',
    icon: 'material-symbols:check-circle-outline',
    iconClass: 'text-(--success)',
    labelClass: 'text-(--success-text)',
    activeClass: 'border-(--success) bg-(--success-subtle)',
  },
  {
    value: '2',
    label: 'admin.status.pending',
    description: 'admin.pendingHint',
    icon: 'material-symbols:schedule-outline',
    iconClass: 'text-(--warning)',
    labelClass: 'text-(--warning-text)',
    activeClass: 'border-(--warning) bg-(--warning-subtle)',
  },
  {
    value: '0',
    label: 'admin.reject',
    description: 'admin.rejectHint',
    icon: 'material-symbols:cancel-outline',
    iconClass: 'text-(--danger)',
    labelClass: 'text-(--danger-text)',
    activeClass: 'border-(--danger) bg-(--danger-subtle)',
  },
]

function openModal(loc: AdminLocation) {
  modalLoc.value = loc
}

const STATUS_TOASTS: Record<string, string> = {
  '0': 'admin.rejectedToast',
  '1': 'admin.approvedToast',
  '2': 'admin.pendingToast',
}

async function setStatus({ id, name, status: current }: AdminLocation, status: string) {
  if (current === status) return
  modalUpdating.value = true
  modalPending.value = status
  try {
    await $fetch(`/api/admin/locations/${id}`, { method: 'PATCH', body: { status } })
    data.value = data.value?.map((l) => (l.id === id ? { ...l, status } : l))
    modalLoc.value = null
    showToast(t(STATUS_TOASTS[status]!, { name }), 'success')
  } catch {
    showToast(t('admin.statusFailed'), 'error')
  } finally {
    modalUpdating.value = false
    modalPending.value = null
  }
}

// AI review — one at a time, so results can't be mixed up
const reviewingId = ref<string | null>(null)

async function reviewWithAi(loc: AdminLocation) {
  reviewingId.value = loc.id
  try {
    const result = await $fetch<Partial<AdminLocation>>(`/api/admin/locations/${loc.id}/review`, {
      method: 'POST',
    })
    data.value = data.value?.map((l) => (l.id === loc.id ? { ...l, ...result } : l))
    if (result.status === '1') {
      showToast(t('admin.aiApproved', { name: loc.name }), 'success')
    } else if (result.ai_decision === 'approve') {
      showToast(t('admin.aiShadow'), 'info')
    } else {
      showToast(t('admin.aiUnsure'), 'info')
    }
  } catch (e: any) {
    showToast(t(serverErrorKey(e) ?? 'admin.aiFailed'), 'error')
  } finally {
    reviewingId.value = null
  }
}

// Delete confirm
const deleteLoc = ref<AdminLocation | null>(null)
useModalFocus(
  () => !!deleteLoc.value,
  () => t('admin.deleteTitle'),
)
const deleteDeleting = ref(false)

function openDeleteConfirm(loc: AdminLocation) {
  deleteLoc.value = loc
}

async function confirmDelete() {
  if (!deleteLoc.value) return
  deleteDeleting.value = true
  try {
    await $fetch(`/api/admin/locations/${deleteLoc.value.id}`, { method: 'DELETE' })
    if (data.value) {
      data.value = data.value.filter((l) => l.id !== deleteLoc.value!.id)
    }
    deleteLoc.value = null
  } catch {
    showToast(t('admin.deleteFailed'), 'error')
  } finally {
    deleteDeleting.value = false
  }
}

function statusLabel(status: string) {
  const option = statusOptions.find((o) => o.value === status)
  return option ? t(option.label) : status
}

function statusColor(status: string): 'success' | 'warning' | 'danger' {
  if (status === '1') return 'success'
  if (status === '2') return 'warning'
  return 'danger'
}

function formatDate(iso: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(localeProperties.value.language, {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

useSeoMeta({ title: () => t('admin.seoTitle') })

onMounted(() => initTheme())
</script>

<style scoped>
/* Let the pill tabs scroll horizontally on narrow screens without a visible scrollbar */
.admin-tabs-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.admin-tabs-scroll::-webkit-scrollbar {
  display: none;
}
</style>
