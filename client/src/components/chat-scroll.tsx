import { ArrowDownIcon, AtIcon } from '@phosphor-icons/react'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/* Scrolling a thread like a chat app: it follows new messages only while you're at the
   bottom; scrolled up to read, it stays put and counts what came in for the jump button.
   Loading older messages at the top keeps your place. */

/** Within this many px of the bottom counts as "at the bottom". */
const NEAR = 80

export function useChatScroll<T extends HTMLElement>({
  count,
  typing = false,
  onTop,
}: {
  /** The number of messages: when it grows, the thread follows or counts them as new. */
  count: number
  /** Someone is typing: the thread follows that line too, but it isn't a new message. */
  typing?: boolean
  /** Scrolled to the top: load older messages. */
  onTop?: () => void
}) {
  const ref = useRef<T>(null)
  const [atBottom, setAtBottom] = useState(true)
  const [unseen, setUnseen] = useState(0)
  const stuck = useRef(true)
  const last = useRef(count)
  /** Set before prepending older messages, so the view can stay on the same message. */
  const keep = useRef<number | null>(null)

  const toBottom = useCallback((smooth = false) => {
    const el = ref.current
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    })
    stuck.current = true
    setAtBottom(true)
    setUnseen(0)
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: a typing line appearing should scroll too
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (keep.current !== null) {
      el.scrollTop += el.scrollHeight - keep.current
      keep.current = null
    } else if (stuck.current) {
      el.scrollTop = el.scrollHeight
    } else if (count > last.current) {
      setUnseen((n) => n + (count - last.current))
    }
    last.current = count
  }, [count, typing])

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR
    stuck.current = near
    setAtBottom(near)
    if (near) setUnseen(0)
    if (el.scrollTop < 40 && onTop) onTop()
  }

  /** Call right before adding older messages above. */
  const keepPlace = () => {
    keep.current = ref.current?.scrollHeight ?? null
  }

  return { ref, onScroll, atBottom, unseen, toBottom, keepPlace }
}

/** Over the thread's foot while scrolled up: "2 new messages" when some came in, or just
    the arrow. */
export function ChatJumpButton({
  unseen,
  mentioned = false,
  onClick,
  className,
}: {
  unseen: number
  /** One of the new messages mentions you: an @ says so. */
  mentioned?: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      data-slot="chat-jump"
      onClick={onClick}
      aria-label={
        unseen
          ? `${unseen} new ${unseen === 1 ? 'message' : 'messages'}${mentioned ? ', one mentions you' : ''}, jump to the newest`
          : 'Jump to the newest message'
      }
      className={cn(
        'chat-jump-in flex h-8 cursor-pointer items-center gap-1.5 bg-popover px-2.5 text-xs font-medium text-popover-foreground shadow-md outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50',
        unseen > 0 &&
          'bg-sidebar-primary text-white hover:bg-sidebar-primary/90',
        className,
      )}
    >
      {mentioned ? (
        <AtIcon className="size-3.5" weight="bold" aria-hidden="true" />
      ) : (
        <ArrowDownIcon className="size-3.5" aria-hidden="true" />
      )}
      {unseen > 0 && (
        <span>
          {unseen} new{mentioned ? ' · mentions you' : ''}
        </span>
      )}
    </button>
  )
}

/** The top of a thread: loads older messages as it scrolls into view, like a list's
    infinite scroll in the other direction (no button). Skeleton bubbles show while they
    load; nothing shows once there are no more. Call `keepPlace()` from `useChatScroll`
    before adding them, so the view stays on the same message. */
export function ChatLoadOlder({
  onLoad,
  loading,
  done,
}: {
  onLoad: () => void
  loading: boolean
  /** Every older message is in: stop watching. */
  done: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const load = useRef(onLoad)
  load.current = onLoad
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || done || loading) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) load.current()
      },
      { rootMargin: '200px 0px 0px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [done, loading])

  if (done) return null
  return (
    <div ref={ref} data-slot="chat-load-older" aria-hidden="true">
      {loading && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="ml-auto h-10 w-1/2" />
        </div>
      )}
    </div>
  )
}
