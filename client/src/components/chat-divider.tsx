import type * as React from 'react'
import { cn } from '@/lib/utils'

/* Marks in a thread, kept quiet so the messages lead (after WhatsApp and Discord):
   - `date`: a small chip in the middle ("Today"), no lines. `sticky` keeps it at the top
     of the scrolling thread while you're in that day, as WhatsApp does.
   - `unread`: one thin orange line where the new messages start, with a small "New" tag at
     its right end (Discord); the tag pops in and the line draws out from it.
     The words ("2 unread messages") are for screen readers.
   - `event`: something that happened ("Sana joined the batch"): a small muted note,
     with an optional icon, no frame. */
export function ChatDivider({
  kind = 'date',
  sticky = false,
  icon,
  className,
  children,
}: {
  kind?: 'date' | 'unread' | 'event'
  /** Dates only: stays at the top of the scrolling thread. */
  sticky?: boolean
  /** Events only: a small icon before the words. */
  icon?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  if (kind === 'unread')
    return (
      <div
        data-slot="chat-divider"
        data-kind="unread"
        data-own-type
        role="status"
        className={cn('relative flex h-4 items-center font-sans', className)}
      >
        <span className="sr-only">{children}</span>
        <span
          aria-hidden="true"
          data-slot="chat-divider-line"
          className="h-px flex-1 bg-sidebar-primary"
        />
        <span
          aria-hidden="true"
          data-slot="chat-divider-tag"
          className="bg-sidebar-primary px-1.5 py-px text-[0.625rem] font-semibold tracking-wider text-white uppercase"
        >
          New
        </span>
      </div>
    )

  if (kind === 'event')
    return (
      <p
        data-slot="chat-divider"
        data-kind="event"
        data-own-type
        className={cn(
          'flex items-center justify-center gap-1.5 text-center font-sans text-xs text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0',
          className,
        )}
      >
        {icon}
        {children}
      </p>
    )

  return (
    <div
      data-slot="chat-divider"
      data-kind="date"
      data-own-type
      className={cn(
        'pointer-events-none flex justify-center font-sans',
        sticky && 'sticky top-2 z-10',
        className,
      )}
    >
      <span
        data-slot="chat-divider-chip"
        className="pointer-events-auto bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs ring-1 ring-foreground/5"
      >
        {children}
      </span>
    </div>
  )
}
