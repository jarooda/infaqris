<template>
  <Dialog :open="true" size="md" :show-close="false" @close="$emit('close')">
    <div class="py-5 space-y-3">
      <!-- Header -->
      <div class="flex items-start justify-between">
        <div class="flex-1 min-w-0">
          <h2 class="text-xl font-bold text-(--text-primary) truncate">{{ location.name }}</h2>
          <p v-if="location.description" class="text-sm text-(--text-secondary) mt-1">
            {{ location.description }}
          </p>
        </div>
        <IconButton
          size="sm"
          class="ml-3 shrink-0"
          :aria-label="$t('common.close')"
          @click="$emit('close')"
        >
          <Icon name="material-symbols:close" />
        </IconButton>
      </div>

      <!-- Coordinate (left) & share (right) -->
      <div class="flex items-center justify-between gap-2">
        <a
          :href="`https://www.google.com/maps?q=${location.latitude},${location.longitude}`"
          target="_blank"
          rel="noopener noreferrer"
          class="text-xs text-(--text-tertiary) hover:text-(--accent) transition-colors inline-flex items-center gap-1 min-w-0"
        >
          <Icon name="material-symbols:location-on-outline" class="w-3 h-3 shrink-0" />
          {{ location.latitude.toFixed(6) }}, {{ location.longitude.toFixed(6) }}
        </a>
        <DropdownMenu align="end">
          <template #trigger>
            <Button variant="secondary" size="sm">
              <template #icon><Icon name="material-symbols:share-outline" /></template>
              {{ $t('detail.share') }}
            </Button>
          </template>
          <div class="jl-share-row">
            <DropdownMenuItem
              :aria-label="$t('detail.shareVia', { app: 'WhatsApp' })"
              @select="shareVia('whatsapp')"
            >
              <template #icon><Icon name="simple-icons:whatsapp" /></template>
            </DropdownMenuItem>
            <DropdownMenuItem
              :aria-label="$t('detail.shareVia', { app: 'Telegram' })"
              @select="shareVia('telegram')"
            >
              <template #icon><Icon name="simple-icons:telegram" /></template>
            </DropdownMenuItem>
            <DropdownMenuItem
              :aria-label="$t('detail.shareVia', { app: 'Facebook' })"
              @select="shareVia('facebook')"
            >
              <template #icon><Icon name="simple-icons:facebook" /></template>
            </DropdownMenuItem>
            <DropdownMenuItem
              :aria-label="$t('detail.shareVia', { app: 'X' })"
              @select="shareVia('x')"
            >
              <template #icon><Icon name="simple-icons:x" /></template>
            </DropdownMenuItem>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="copyShareLink">
            <template #icon><Icon name="material-symbols:content-copy-outline" /></template>
            {{ $t('detail.copyLink') }}
          </DropdownMenuItem>
        </DropdownMenu>
      </div>

      <!-- Pending approval banner -->
      <Alert v-if="isPending" tone="warning">
        <template #icon><Icon name="material-symbols:schedule" /></template>
        {{ $t('detail.pendingApproval') }}
      </Alert>

      <!-- QR Code (hidden for pending entries, and gated behind a trust prompt on MCC mismatch) -->
      <div
        v-if="showQr"
        class="flex flex-col items-center gap-3 py-4 px-4 bg-(--surface-sunken) rounded-xl text-center"
      >
        <canvas ref="qrCanvas" class="rounded-lg" />
        <Button variant="primary" @click="saveQr">
          <template #icon><Icon name="material-symbols:download" /></template>
          {{ $t('detail.saveQr') }}
        </Button>
        <p class="text-xs text-(--text-secondary)">{{ $t('detail.saveQrHint') }}</p>
      </div>
      <!-- MCC mismatch: warn, then gate the QR behind a trust prompt -->
      <template v-else-if="!isPending && hasMccMismatch">
        <Alert tone="warning">
          <template #icon><Icon name="material-symbols:warning-outline" /></template>
          <strong>{{ $t('mcc.attention') }}</strong
          >{{ ' ' }}
          <i18n-t keypath="mcc.warning" tag="span" scope="global">
            <template #category
              ><strong>{{ qrisInfo?.mccLabel || $t('mcc.unknown') }}</strong></template
            >
          </i18n-t>
          <NuxtLink
            to="/faq#mcc"
            class="flex w-fit items-center gap-0.5 mt-1 text-(--accent) hover:underline"
          >
            <Icon name="material-symbols:info-outline" class="w-3 h-3" />
            {{ $t('mcc.what') }}
          </NuxtLink>
        </Alert>
        <div
          class="flex flex-col items-center gap-3 py-6 px-4 bg-(--surface-sunken) rounded-xl text-center"
        >
          <Icon
            name="material-symbols:visibility-off-outline"
            class="text-2xl text-(--text-tertiary)"
          />
          <p class="text-xs text-(--text-secondary)">
            {{ $t('detail.qrHidden') }}
          </p>
          <Button variant="secondary" size="sm" @click="qrRevealed = true">
            {{ $t('detail.showQr') }}
          </Button>
        </div>
      </template>

      <!-- QRIS Info (always shown when qris data is present) -->
      <div class="space-y-2">
        <QrisInfo v-if="qrisInfo" :info="qrisInfo" />
        <Alert v-else tone="warning">
          <template #icon><Icon name="material-symbols:warning-outline" /></template>
          {{ $t('detail.invalidQris') }}
        </Alert>

        <!-- Edit & Delete: only for admins -->
        <div v-if="isAdmin" class="flex gap-2 pt-1">
          <Button variant="secondary" full-width @click="$emit('edit', location)">{{
            $t('common.edit')
          }}</Button>
          <Button variant="danger" full-width @click="confirmingDelete = true">{{
            $t('common.delete')
          }}</Button>
        </div>
      </div>

      <!-- Report link -->
      <div class="flex justify-center">
        <a
          :href="reportUrl"
          class="text-xs text-(--text-tertiary) hover:text-(--danger) transition-colors"
        >
          {{ $t('detail.report') }}
        </a>
      </div>

      <!-- Attribution -->
      <div
        v-if="location.created_at"
        class="border-t border-(--border-subtle) pt-3 flex items-center justify-between gap-4"
      >
        <div
          class="flex items-center gap-1.5 text-xs text-(--text-tertiary) cursor-default"
          :title="location.creator"
        >
          <Icon name="material-symbols:person-add" class="text-sm shrink-0" />
          <span>{{ formatDate(location.created_at) }}</span>
        </div>
        <div
          v-if="location.modified_at"
          class="flex items-center gap-1.5 text-xs text-(--text-tertiary) cursor-default"
          :title="location.latest_editor"
        >
          <Icon name="material-symbols:edit" class="text-sm shrink-0" />
          <span>{{ formatDate(location.modified_at) }}</span>
        </div>
      </div>
    </div>
  </Dialog>

  <!-- Delete confirmation dialog -->
  <Dialog
    :open="confirmingDelete"
    size="sm"
    :title="$t('detail.deleteTitle')"
    :show-close="false"
    @close="cancelDelete"
  >
    <i18n-t
      keypath="detail.deletePrompt"
      tag="p"
      scope="global"
      class="text-sm text-(--text-secondary) mb-4"
    >
      <template #phrase
        ><span class="font-mono font-semibold text-(--danger)">DELETE QRIS</span></template
      >
    </i18n-t>
    <Input
      v-model="deleteConfirmText"
      type="text"
      placeholder="DELETE QRIS"
      class="font-mono"
      :invalid="!!deleteConfirmText && !canConfirmDelete"
    />
    <p v-if="deleteError" class="text-xs text-(--danger-text) mt-3 text-center">
      {{ deleteError }}
    </p>
    <template #footer>
      <Button variant="secondary" @click="cancelDelete">{{ $t('common.cancel') }}</Button>
      <Button variant="danger" :disabled="!canConfirmDelete || deleting" @click="handleDelete">
        {{ deleting ? $t('common.deleting') : $t('common.confirm') }}
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import QRCode from 'qrcode'
import type { QrisLocation } from '~/types'
import { parseQris, isMccMismatch } from '#shared/utils/parseQris'
import QrisInfo from '~/components/QrisInfo.vue'
import { Dialog } from '~/components/ui/dialog'
import { Alert } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { IconButton } from '~/components/ui/icon-button'
import { Input } from '~/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '~/components/ui/dropdown-menu'

const props = defineProps<{ location: QrisLocation }>()
const emit = defineEmits<{
  close: []
  edit: [location: QrisLocation]
  deleted: []
}>()

const { t, localeProperties } = useI18n()
const { isAdmin } = useAuth()
const { deleteLocation } = useLocations()
const { show: showToast } = useToast()
const qrCanvas = ref<HTMLCanvasElement | null>(null)
const confirmingDelete = ref(false)
const deleteConfirmText = ref('')
const deleting = ref(false)
const deleteError = ref('')
useModalFocus(
  () => true,
  () => props.location.name,
)
useModalFocus(
  () => confirmingDelete.value,
  () => t('detail.deleteTitle'),
)

const isPending = computed(() => props.location.status === '2')
const qrisInfo = computed(() => parseQris(props.location.qris))
const canConfirmDelete = computed(() => deleteConfirmText.value === 'DELETE QRIS')

// MCC mismatch: registered under a non-religious category. When this warning shows,
// the QR is hidden behind a trust prompt so the user must consciously choose to reveal it.
const hasMccMismatch = computed(() => isMccMismatch(qrisInfo.value?.mcc))
const qrRevealed = ref(false)
const showQr = computed(() => !isPending.value && (!hasMccMismatch.value || qrRevealed.value))

function shareUrl(): string {
  const { origin } = useRequestURL()
  return `${origin}/?id=${props.location.id}`
}

const reportUrl = computed(() => {
  const subject = t('detail.reportSubject', { name: props.location.name })
  const body = t('detail.reportBody', { name: props.location.name, url: shareUrl() })
  return `mailto:me@jaluwibowo.id?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

function shareText(): string {
  return t('detail.shareText', { name: props.location.name })
}

function shareMessage(): string {
  return `${shareText()} ${shareUrl()}`
}

function shareVia(target: 'whatsapp' | 'telegram' | 'facebook' | 'x') {
  const url = shareUrl()
  const text = shareText()
  const links: Record<typeof target, string> = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareMessage())}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    // Facebook's sharer.php only ever reads og:title/og:description/og:image from
    // the shared URL itself (it ignores any prefilled text) — the page's meta tags
    // are what fill in the post, not a query param here.
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  }
  window.open(links[target], '_blank', 'noopener,noreferrer')
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(shareUrl())
    showToast(t('detail.linkCopied'), 'success')
  } catch {
    showToast(t('detail.copyFailed'), 'error')
  }
}

function cancelDelete() {
  confirmingDelete.value = false
  deleteConfirmText.value = ''
  deleteError.value = ''
}

async function renderQr() {
  await nextTick()
  if (qrCanvas.value && props.location.qris) {
    await QRCode.toCanvas(qrCanvas.value, props.location.qris, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
    })
  }
}

// Donors can't scan the screen of the phone they pay with, so they need the QR as an image.
async function saveQr() {
  const name = `QRIS ${props.location.name.replace(/[\\/:*?"<>|]/g, '-')}.png`
  try {
    const canvas = document.createElement('canvas')
    await QRCode.toCanvas(canvas, props.location.qris, {
      width: 1024,
      margin: 4,
      errorCorrectionLevel: 'M',
    })
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'),
    )

    // On iOS a download lands in Files, but payment apps read Photos. iPads report as Mac.
    const isIos =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    const files = [new File([blob], name, { type: 'image/png' })]
    if (isIos && navigator.canShare?.({ files })) {
      await navigator.share({ files })
      return
    }

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    showToast(t('detail.qrSaved'), 'success')
  } catch (e: any) {
    if (e?.name === 'AbortError') return // share sheet closed
    showToast(t('detail.saveQrFailed'), 'error')
  }
}

// Draw the QR whenever it becomes visible — on initial open (no mismatch) or when revealed.
watch(
  showQr,
  (visible) => {
    if (visible) renderQr()
  },
  { immediate: true },
)

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(localeProperties.value.language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

async function handleDelete() {
  deleting.value = true
  deleteError.value = ''
  try {
    await deleteLocation(props.location.id)
    showToast(t('detail.deleted'), 'success')
    emit('deleted')
    emit('close')
  } catch (e: any) {
    deleteError.value = t(serverErrorKey(e) ?? 'detail.deleteFailed')
    // This dialog unmounts while the entry is optimistically hidden, so show a toast too.
    showToast(deleteError.value, 'error')
  } finally {
    deleting.value = false
    deleteConfirmText.value = ''
  }
}
</script>

<style scoped>
/* Lay the social share items out as an icon-only row instead of the menu's
   default full-width, labelled rows. */
.jl-share-row {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1);
}
.jl-share-row :deep(.jl-menu__item) {
  width: auto;
  padding: var(--space-2);
  color: var(--text-secondary);
}
.jl-share-row :deep(.jl-menu__item-icon) {
  color: inherit;
}
</style>
