import { cn } from '@/lib/utils'

/** A live space's sound: four thin bars rising and falling out of step (chat.css), in the text colour. Still bars with reduced motion. Decorative. */
export function ChatLiveWave({ className }: { className?: string }) {
  return (
    <span
      data-slot="chat-live-wave"
      aria-hidden="true"
      className={cn('inline-flex h-3 shrink-0 items-center gap-px', className)}
    >
      <span className="h-full w-[2px] bg-current" />
      <span className="h-full w-[2px] bg-current" />
      <span className="h-full w-[2px] bg-current" />
      <span className="h-full w-[2px] bg-current" />
    </span>
  )
}
