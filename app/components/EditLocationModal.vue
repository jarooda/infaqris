<template>
  <Dialog :open="true" :title="$t('form.editTitle')" @close="$emit('close')">
    <div class="space-y-4 pb-2">
      <Field :label="$t('form.name')" :hint="$t('form.nameHint')" required html-for="edit-name">
        <Input id="edit-name" v-model="form.name" type="text" maxlength="100" disabled />
      </Field>

      <Field :label="$t('form.description')" html-for="edit-desc">
        <Textarea id="edit-desc" v-model="form.description" rows="3" maxlength="100" />
      </Field>

      <Field label="QRIS" required>
        <template v-if="!replacingQr">
          <div
            class="p-3 border rounded-xl"
            :class="
              qrisReplaced
                ? 'border-(--success) bg-(--success-subtle)'
                : 'border-(--border-default) bg-(--surface-sunken)'
            "
          >
            <p v-if="qrisReplaced" class="text-xs font-medium text-(--success-text) mb-2">
              {{ $t('form.newQris') }}
            </p>
            <QrisInfo v-if="parsedQris" :info="parsedQris" :highlight="qrisReplaced" />
            <div v-else class="flex items-center gap-2 text-xs text-(--warning-text)">
              <Icon name="material-symbols:warning-outline" class="w-4 h-4 shrink-0" />
              <span>{{ $t('form.invalidQris') }}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" class="mt-1.5" @click="replacingQr = true">
            {{ qrisReplaced ? $t('form.replaceAgain') : $t('form.replaceQr') }}
          </Button>
        </template>

        <template v-else>
          <ClientOnly>
            <QrScanner @scanned="onQrisScanned" />
          </ClientOnly>
          <Button variant="ghost" size="sm" class="mt-2" @click="replacingQr = false">{{
            $t('common.cancel')
          }}</Button>
        </template>
      </Field>

      <Field :label="$t('form.location')">
        <ClientOnly>
          <LocationPicker
            v-model="form.location"
            :locations="locations"
            :exclude-id="props.location.id"
          />
        </ClientOnly>
      </Field>

      <div ref="turnstileRef" class="flex justify-center" />
    </div>

    <template #footer>
      <Button variant="primary" full-width :disabled="!canSubmit || saving" @click="submit">
        {{ saving ? $t('common.saving') : $t('form.saveChanges') }}
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { QrisLocation } from '~/types'
import { parseQris } from '#shared/utils/parseQris'
import QrisInfo from '~/components/QrisInfo.vue'
import { Dialog } from '~/components/ui/dialog'
import { Field } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'
import { Button } from '~/components/ui/button'

const props = defineProps<{ location: QrisLocation }>()
const emit = defineEmits<{
  close: []
  updated: []
}>()

const { t, locale } = useI18n()
useModalFocus(
  () => true,
  () => t('form.editTitle'),
)
const { updateLocation, locations } = useLocations()
const { show: showToast } = useToast()
const { isOnline } = useNetworkStatus()
const runtimeConfig = useRuntimeConfig()
const saving = ref(false)
const replacingQr = ref(false)
const qrisReplaced = ref(false)

const turnstileRef = ref<HTMLElement | null>(null)
const turnstileToken = ref('')
let turnstileWidgetId: string | null = null
const siteKey = runtimeConfig.public.turnstileSiteKey as string

async function renderTurnstile() {
  if (!siteKey || !turnstileRef.value || !isOnline.value) return
  // Load script if not yet present
  if (!(window as any).turnstile) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
      script.onload = () => resolve()
      script.onerror = () => reject()
      document.head.appendChild(script)
    })
  }
  if (turnstileWidgetId !== null) {
    ;(window as any).turnstile.remove(turnstileWidgetId)
    turnstileWidgetId = null
    turnstileToken.value = ''
  }
  turnstileWidgetId = (window as any).turnstile.render(turnstileRef.value, {
    sitekey: siteKey,
    language: locale.value,
    callback: (token: string) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
  })
}

onMounted(() => renderTurnstile().catch(() => {}))
watch(isOnline, () => renderTurnstile().catch(() => {}))

onUnmounted(() => {
  if (turnstileWidgetId !== null) {
    ;(window as any).turnstile?.remove(turnstileWidgetId)
  }
})

function onQrisScanned(value: string) {
  form.qris = value
  qrisReplaced.value = true
  replacingQr.value = false
}

const form = reactive({
  name: props.location.name,
  description: props.location.description,
  qris: props.location.qris,
  location: {
    lat: props.location.latitude,
    lng: props.location.longitude,
  } as { lat: number; lng: number } | null,
})

const parsedQris = computed(() => parseQris(form.qris))
const canSubmit = computed(
  () =>
    !!form.name.trim() &&
    !!form.qris.trim() &&
    !!form.location &&
    (!siteKey || !isOnline.value || !!turnstileToken.value),
)

async function submit() {
  if (!form.location) return
  saving.value = true
  try {
    const saved = await updateLocation(
      props.location.id,
      {
        name: form.name.trim(),
        description: form.description.trim(),
        qris: form.qris.trim(),
        latitude: form.location.lat,
        longitude: form.location.lng,
      },
      turnstileToken.value || undefined,
    )
    if (saved._pending) showToast(t('form.queued'), 'info')
    else showToast(t('form.changesSaved'), 'success')
    emit('updated')
    emit('close')
  } catch (e: any) {
    showToast(t(serverErrorKey(e) ?? 'form.saveFailed'), 'error')
    // Reset widget so the user can retry
    if (turnstileWidgetId !== null) {
      ;(window as any).turnstile?.reset(turnstileWidgetId)
      turnstileToken.value = ''
    }
  } finally {
    saving.value = false
  }
}
</script>
