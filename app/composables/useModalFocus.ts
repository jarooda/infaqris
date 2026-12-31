const MODALS = '[role="dialog"][aria-modal="true"]'
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'

/** Names a JLDS Dialog or Drawer, moves focus into it, keeps Tab inside, and returns focus
 *  on close. Lives here because `jlds update` overwrites the vendored components: remove it
 *  once JLDS handles focus itself. */
export function useModalFocus(open: () => boolean, label: () => string) {
  let modal: HTMLElement | null = null
  let opener: HTMLElement | null = null

  // The last one in the DOM is on top (the delete prompt over the location details).
  const topModal = () => Array.from(document.querySelectorAll<HTMLElement>(MODALS)).pop() ?? null

  function onKey(e: KeyboardEvent) {
    if (e.key !== 'Tab' || !modal || modal !== topModal()) return
    const active = document.activeElement
    // Menus and popovers opened from the dialog live in <body>.
    if (active?.closest('[data-jl-anchored]')) return

    const items = Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.getClientRects().length,
    )
    const first = items[0]
    const last = items[items.length - 1]
    const outside = !modal.contains(active)
    if (e.shiftKey && (outside || active === modal || active === first)) {
      e.preventDefault()
      last?.focus()
    } else if (!e.shiftKey && (outside || active === last)) {
      e.preventDefault()
      first?.focus()
    }
  }

  function enter() {
    modal = topModal()
    if (!modal) return
    opener = document.activeElement as HTMLElement | null
    modal.tabIndex = -1
    modal.setAttribute('aria-label', label())
    modal.focus({ preventScroll: true })
    document.addEventListener('keydown', onKey)
  }

  function leave() {
    if (!modal) return
    document.removeEventListener('keydown', onKey)
    modal = null
    if (opener?.isConnected) opener.focus({ preventScroll: true })
    opener = null
  }

  // `post`: the dialog has to be in the DOM first.
  watch(open, (isOpen) => (isOpen ? enter() : leave()), { flush: 'post' })
  watch(label, (text) => modal?.setAttribute('aria-label', text))
  onMounted(() => open() && enter())
  onBeforeUnmount(leave)
}
