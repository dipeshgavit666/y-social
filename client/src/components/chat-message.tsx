import {
  CheckIcon,
  ChecksIcon,
  ClockIcon,
  SmileyIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import type * as React from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import './chat.css'

/* One message in a chat: the avatar beside a column of bubbles, with a header (name,
   time) above and a footer (time, delivery status, actions) below. `align="end"` is the
   signed-in person's own message: it sits on the right and its avatar moves to the right.
   The avatar lines up with the bottom edge of the last bubble, never with the footer or
   reactions under it (chat.css). `avatar="top"` instead puts a small face over the first
   bubble's top outer corner, on both sides: for a 1:1 chat, where no name is needed.
   `data-own-type` stops an inherited mono at the message and `font-sans` sets the app's
   font again (it would otherwise inherit the mono around it). */

function Message({
  className,
  align = 'start',
  highlighted = false,
  avatar = 'bottom',
  enter = false,
  ...props
}: React.ComponentProps<'div'> & {
  /** It just arrived: it fades up into place (chat.css). Set `--motion-i` (0, 1,
      2…) in `style` so a burst lands one after another. Never on history already shown. */
  enter?: boolean
  align?: 'start' | 'end'
  /** Where the avatar sits: by the last bubble (groups) or the first (1:1 chats). */
  avatar?: 'top' | 'bottom'
  /** The message mentions the signed-in person: a quiet orange edge marks it. */
  highlighted?: boolean
}) {
  return (
    <div
      data-slot="message"
      data-own-type
      data-align={align}
      data-highlighted={highlighted || undefined}
      data-avatar={avatar}
      data-enter={enter || undefined}
      className={cn(
        'group/message flex w-full items-end gap-2 data-[avatar=top]:items-start font-sans data-[align=end]:flex-row-reverse',
        'relative data-highlighted:-mx-2 data-highlighted:w-[calc(100%+1rem)] data-highlighted:bg-linear-to-r data-highlighted:from-sidebar-primary/12 data-highlighted:via-sidebar-primary/4 data-highlighted:to-transparent data-highlighted:px-2 data-highlighted:py-1.5',
        // The orange bar: its own line just inside the left edge, straight even when the
        // row has round corners.
        'data-highlighted:before:absolute data-highlighted:before:inset-y-1.5 data-highlighted:before:left-0 data-highlighted:before:w-0.5 data-highlighted:before:bg-sidebar-primary',
        className,
      )}
      {...props}
    />
  )
}

/** Messages in a row from one sender. Only the last shows the avatar; the rest pass
    `MessageAvatar hidden` so they stay in line. */
function MessageGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="message-group"
      className={cn('flex flex-col gap-1', className)}
      {...props}
    />
  )
}

/** Holds the avatar. Pass `hidden` on earlier messages of a run so the column keeps its place. */
function MessageAvatar({
  className,
  hidden = false,
  ...props
}: React.ComponentProps<'div'> & { hidden?: boolean }) {
  return (
    <div
      data-slot="message-avatar"
      aria-hidden={hidden || undefined}
      className={cn(
        'flex w-8 shrink-0 self-end',
        hidden && 'invisible',
        className,
      )}
      {...props}
    />
  )
}

/** The column of header, bubbles and footer: up to 80% of the row and never past 36rem,
    so lines stay readable on a wide screen (about 70 characters); the whole row for a ghost
    bubble (assistant text, rich content). */
function MessageContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        'flex max-w-[min(80%,36rem)] min-w-0 flex-col items-start gap-1 group-data-[align=end]/message:items-end',
        'has-[>[data-variant=ghost]]:max-w-full has-[>[data-variant=ghost]]:flex-1',
        className,
      )}
      {...props}
    />
  )
}

/** The sender's name and the time, over the first bubble of a run. A long name is cut short. */
function MessageHeader({
  className,
  name,
  time,
  children,
  ...props
}: React.ComponentProps<'div'> & { name?: React.ReactNode; time?: string }) {
  return (
    <div
      data-slot="message-header"
      className={cn(
        'flex max-w-full min-w-0 items-baseline gap-2 text-xs group-data-[align=end]/message:flex-row-reverse',
        className,
      )}
      {...props}
    >
      {name && (
        <span className="max-w-48 min-w-0 truncate font-medium uppercase">
          {name}
        </span>
      )}
      {time && <time className="shrink-0 text-muted-foreground">{time}</time>}
      {children}
    </div>
  )
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

const STATUS: Record<
  MessageStatus,
  { label: string; icon: React.ElementType; className?: string }
> = {
  sending: { label: 'Sending', icon: ClockIcon, className: 'opacity-70' },
  sent: { label: 'Sent', icon: CheckIcon, className: 'opacity-70' },
  delivered: { label: 'Delivered', icon: ChecksIcon, className: 'opacity-70' },
  read: { label: 'Read', icon: ChecksIcon, className: 'text-primary' },
  failed: {
    label: 'Not sent',
    icon: WarningCircleIcon,
    className: 'text-destructive',
  },
}

/** Whether a message got there, as WhatsApp shows it: a clock while it's sending, one tick
    once sent, two once delivered, two in orange once read. Only the icon shows; its word
    ("Read") is for screen readers (no hover label: the browser's would cover the
    message). Not sent also says so, since it needs you to act. `detail` ("Read at
    4:56 PM") shows on hover or focus, below the ticks, never over the message. */
function MessageStatusMark({
  status,
  detail,
  className,
}: {
  status: MessageStatus
  detail?: string
  className?: string
}) {
  const s = STATUS[status]
  const mark = (
    <span
      data-slot="message-status"
      data-status={status}
      className={cn('inline-flex items-center gap-1', s.className, className)}
    >
      <s.icon className="size-4" weight="bold" aria-hidden="true" />
      {status === 'failed' ? (
        s.label
      ) : (
        <span className="sr-only">{s.label}</span>
      )}
    </span>
  )
  if (!detail) return mark
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              className="inline-flex cursor-default outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          }
        >
          {mark}
        </TooltipTrigger>
        <TooltipContent side="bottom">{detail}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/** Which status a chat shows: in a group chat (`group`), only Sending and Not sent, since
    ticks for hundreds of readers mean nothing there. */
function shownStatus(status: MessageStatus | undefined, group: boolean) {
  return group && status !== 'sending' && status !== 'failed'
    ? undefined
    : status
}

/** Under the bubble, for what has no bubble to hold its time (a file, an upload): the
    time and the status mark, and small actions (Try again) as `children`. Text, photos,
    GIFs, videos and voice notes carry their time inside the bubble instead (`BubbleMeta`).
    Always 1.25rem tall, so the avatar can line up with the bubble. */
function MessageFooter({
  className,
  time,
  status: givenStatus,
  statusDetail,
  group = false,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  time?: string
  status?: MessageStatus
  statusDetail?: string
  /** A group or community chat: no sent, delivered or read ticks. */
  group?: boolean
}) {
  const status = shownStatus(givenStatus, group)
  return (
    <div
      data-slot="message-footer"
      className={cn(
        'flex h-5 items-center gap-1.5 text-[0.6875rem] text-muted-foreground',
        className,
      )}
      {...props}
    >
      {time && <time>{time}</time>}
      {status && (
        <MessageStatusMark
          status={status}
          detail={group ? undefined : statusDetail}
        />
      )}
      {children}
    </div>
  )
}

/** Wraps the bubble so `MessageActions` can sit beside it. */
function MessageBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="message-body"
      className={cn('relative flex max-w-full min-w-0 flex-col', className)}
      {...props}
    />
  )
}

/** Beside the bubble on its open side (left of your own, right of everyone else's): the
    smiley that opens the reactions, as in WhatsApp on a computer. The rest of what you can
    do with a message lives in its menu (`BubbleMenuButton`, or a right-click). It shows
    while the message is hovered or the smiley has focus or its popup open, and never on a
    touch screen, where a double tap opens the reactions and a long press the menu. Put it
    inside `MessageBody`, with a `MessageReactButton`. */
function MessageActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="message-actions"
      className={cn(
        'absolute top-1/2 flex -translate-y-1/2 items-center gap-0.5 text-muted-foreground',
        'group-data-[align=start]/message:left-full group-data-[align=start]/message:ml-1',
        'group-data-[align=end]/message:right-full group-data-[align=end]/message:mr-1 group-data-[align=end]/message:flex-row-reverse',
        'opacity-0 group-hover/message:opacity-100 focus-within:opacity-100 has-data-open:opacity-100',
        'pointer-coarse:hidden',
        className,
      )}
      {...props}
    />
  )
}

/** The smiley in `MessageActions`: a big bare icon (1.5rem), no background, as in
    WhatsApp; it darkens on hover. Usually the reactions popover's trigger
    (`render={<MessageReactButton />}`). */
function MessageReactButton({
  className,
  children,
  ...props
}: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label="React"
      title="React"
      data-message-react
      className={cn(
        'flex size-8 cursor-pointer items-center justify-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-open:text-foreground [&_svg]:size-6',
        className,
      )}
      {...props}
    >
      {children ?? <SmileyIcon aria-hidden="true" />}
    </button>
  )
}

export {
  Message,
  MessageActions,
  MessageAvatar,
  MessageBody,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageReactButton,
  MessageStatusMark,
  shownStatus,
}
