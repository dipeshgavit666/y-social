import { ArrowBendUpLeftIcon, CaretDownIcon } from '@phosphor-icons/react'
import {
  mergeProps,
  type RenderProp,
  renderElement,
} from '@ui-sdk/react/primitive'
import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'
import { useState } from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { playUiSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { type MessageStatus, MessageStatusMark, shownStatus } from '@/components/chat-message'
import { formatReactionCount } from '@/lib/chat-reaction-count'

/* A chat bubble: square like everything else. Your own
   messages are the dark `default` bubble, everyone else's `muted`; orange is kept for
   mentions, read receipts and your reactions. A bubble sizes to its content, up to the
   message column (80% of the row); `ghost` has no frame and takes the whole row; `media` has
   no frame and fits a photo, GIF or video sent on its own. */

const bubbleVariants = cva(
  [
    'relative flex max-w-full min-w-0 flex-col gap-2 rounded-none font-sans text-sm',
    // Reactions hang over the top or bottom edge: keep room for them.
    // They sit mostly outside it, reaching only into its padding, so they never touch the
    // words (a square bubble has no round corner to tuck them into).
    'has-[>[data-slot=bubble-reactions][data-side=bottom]]:mb-[1.125rem] has-[>[data-slot=bubble-reactions][data-side=top]]:mt-[1.125rem] has-[>[data-slot=bubble-reactions]]:min-w-24',
    'data-[align=end]:self-end',
  ],
  {
    variants: {
      variant: {
        default:
          'bg-foreground text-background [--bubble-bg:var(--foreground)]',
        secondary:
          'bg-secondary text-secondary-foreground [--bubble-bg:var(--secondary)]',
        muted: 'bg-muted text-foreground [--bubble-bg:var(--muted)]',
        tinted:
          'bg-sidebar-primary/10 text-foreground [--bubble-bg:color-mix(in_oklab,var(--sidebar-primary)_10%,var(--background))]',
        outline:
          'border bg-background text-foreground [--bubble-bg:var(--background)]',
        ghost:
          'w-full bg-transparent text-foreground [--bubble-bg:var(--background)]',
        /** A photo, GIF or video sent on its own (no words, no quote): no frame, just the
            media with its corners. With a caption or a quote, use the sender's variant. */
        media: 'w-fit bg-transparent text-foreground',
        destructive:
          'bg-destructive/10 text-destructive [--bubble-bg:color-mix(in_oklab,var(--destructive)_10%,var(--background))]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export type BubbleVariant = NonNullable<
  VariantProps<typeof bubbleVariants>['variant']
>

function Bubble({
  className,
  variant = 'default',
  align,
  ...props
}: React.ComponentProps<'div'> &
  VariantProps<typeof bubbleVariants> & {
    /** On its own, outside a `Message`: which side it sits on. Inside one, `Message` decides. */
    align?: 'start' | 'end'
  }) {
  return (
    <div
      data-slot="bubble"
      data-own-type
      data-variant={variant}
      data-align={align}
      className={cn(bubbleVariants({ variant }), className)}
      {...props}
    />
  )
}

/** The words. Long words and links break anywhere rather than push the bubble wider.
    `render={<button type="button" onClick={…} />}` (or an `<a>`) makes the bubble a quick
    reply or a link, with its own hover and focus ring. */
function BubbleContent({
  className,
  render,
  ...props
}: React.ComponentProps<'div'> & { render?: RenderProp }) {
  return renderElement(
    'div',
    mergeProps(
      { 'data-slot': 'bubble-content' },
      {
        className: cn(
          'block px-3 py-2 text-left leading-relaxed whitespace-pre-wrap wrap-anywhere in-data-[variant=ghost]:px-0',
          '[button&,a&]:cursor-pointer [button&,a&]:outline-none [button&,a&]:hover:bg-foreground/5 [button&,a&]:focus-visible:ring-2 [button&,a&]:focus-visible:ring-ring/40',
          className,
        ),
      },
      props,
    ),
    render,
  )
}

/** The chevron in the bubble's top right corner that opens its menu, as in WhatsApp on a
    computer: it shows while the message is hovered, focused or its menu is open, on the
    bubble's own colour (`--bubble-bg`, set by each variant), fading into the words beside
    it (a dark chip on a photo sent alone), and never on a touch screen,
    where a long press opens the menu. Put it inside the `Bubble`; it is usually a menu's
    trigger (`render={<BubbleMenuButton />}`). */
function BubbleMenuButton({
  className,
  children,
  ...props
}: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="bubble-menu-button"
      data-bubble-menu
      aria-label="Message menu"
      className={cn(
        // On the bubble's colour, fading into the words to its left (WhatsApp).
        'absolute top-0 right-0.5 z-[2] flex size-5 cursor-pointer items-center justify-center bg-(--bubble-bg) shadow-[-0.75rem_0_0.5rem_-0.125rem_var(--bubble-bg)] outline-none [clip-path:inset(0_0_0_-1.5rem)] [&_svg]:size-3',
        'in-data-[variant=media]:bg-black/55 in-data-[variant=media]:shadow-none in-data-[variant=media]:text-white',
        'opacity-0 group-hover/message:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 data-open:opacity-100',
        'pointer-coarse:hidden',
        className,
      )}
      {...props}
    >
      {children ?? <CaretDownIcon weight="bold" aria-hidden="true" />}
    </button>
  )
}

/** Bubbles sent one after another: stacked tight, under one avatar. */
function BubbleGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="bubble-group"
      className={cn(
        'flex max-w-full flex-col items-start gap-0.5 group-data-[align=end]/message:items-end',
        className,
      )}
      {...props}
    />
  )
}

/** The message this one answers, quoted at the top of the bubble. Clicking it can jump there. */
function BubbleReply({
  className,
  author,
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<'button'>, 'type'> & {
  author: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-slot="bubble-reply"
      onClick={onClick}
      className={cn(
        'relative mx-1 mt-1 flex min-w-0 flex-col items-start gap-0.5 bg-background/10 py-1.5 pr-2 pl-3.5 text-left text-xs',
        // The orange bar: its own line just inside the left edge, so it stays straight
        // when the quote has round corners.
        'before:absolute before:inset-y-1.5 before:left-1.5 before:w-0.5 before:bg-sidebar-primary',
        'in-data-[variant=muted]:bg-background/70 in-data-[variant=outline]:bg-muted in-data-[variant=secondary]:bg-background/70 in-data-[variant=tinted]:bg-background/70',
        onClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default',
        className,
      )}
      {...props}
    >
      <span className="inline-flex items-center gap-1 font-medium uppercase">
        <ArrowBendUpLeftIcon className="size-3" aria-hidden="true" />
        {author}
      </span>
      <span className="line-clamp-2 opacity-75 wrap-anywhere">{children}</span>
    </button>
  )
}

export type Reaction = {
  emoji: string
  count: number
  /** The signed-in person reacted with it. */
  mine?: boolean
  label: string
}

/** Reactions hung on the bubble's edge: put it last inside the `Bubble`. With `reactions`
    each is a button that toggles yours (`onToggle`); past `max` the rest fold into "+n", which opens them all.
    Or pass your own `children` (a quick action, a read tick with a tooltip). `side` is the
    edge (bottom), `align` the corner (end). Counts over 999 show short (1.2k); the label
    keeps the exact number. You can add several different reactions to one message. Adding yours plays a tick
    (behind the sound switch) instead of the click. */
function BubbleReactions({
  reactions,
  onToggle,
  max = 4,
  side = 'bottom',
  align = 'end',
  className,
  children,
}: {
  reactions?: Reaction[]
  onToggle?: (emoji: string) => void
  max?: number
  side?: 'top' | 'bottom'
  align?: 'start' | 'end'
  className?: string
  children?: React.ReactNode
}) {
  if (!children && (!reactions || reactions.length === 0)) return null
  const shown = reactions?.slice(0, max) ?? []
  const hidden = reactions?.slice(max) ?? []
  return (
    <div
      data-slot="bubble-reactions"
      data-side={side}
      data-align={align}
      className={cn(
        'absolute z-10 flex max-w-[calc(100%-1rem)] gap-1 text-foreground',
        side === 'bottom' ? '-bottom-[1.125rem]' : '-top-[1.125rem]',
        align === 'end' ? 'right-2' : 'left-2',
        className,
      )}
    >
      {shown.map((r) => (
        <button
          key={r.emoji}
          type="button"
          aria-pressed={!!r.mine}
          aria-label={`${r.label}: ${r.count}${r.mine ? ', including you' : ''}`}
          data-own-sound
          onClick={() => {
            if (!r.mine) playUiSound('tick')
            onToggle?.(r.emoji)
          }}
          className={cn(
            'inline-flex h-6 shrink-0 items-center gap-1 border bg-background px-1.5 text-xs tabular-nums transition-colors duration-(--motion-fast) ease-(--motion-ease) hover:bg-muted',
            // Yours: an orange tint mixed into a solid chip, so the bubble under it never
            // shows through.
            r.mine &&
              'border-sidebar-primary bg-[color-mix(in_oklab,var(--sidebar-primary)_12%,var(--background))] text-sidebar-primary hover:bg-[color-mix(in_oklab,var(--sidebar-primary)_20%,var(--background))]',
          )}
        >
          <span aria-hidden="true">{r.emoji}</span>
          {r.count > 1 && formatReactionCount(r.count)}
        </button>
      ))}
      {hidden.length > 0 && reactions && (
        <AllReactions
          reactions={reactions}
          hidden={hidden}
          onToggle={onToggle}
        />
      )}
      {children}
    </div>
  )
}

/** "+n" on a bubble with more kinds than fit: opens every reaction on the message, busiest
    first, with exact counts; tap one to add or take back yours. */
function AllReactions({
  reactions,
  hidden,
  onToggle,
}: {
  reactions: Reaction[]
  hidden: Reaction[]
  onToggle?: (emoji: string) => void
}) {
  const people = reactions.reduce((sum, r) => sum + r.count, 0)
  const sorted = [...reactions].sort((a, b) => b.count - a.count)
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${hidden.length} more reactions: ${hidden.map((r) => r.label).join(', ')}. Show all`}
        className="inline-flex h-6 shrink-0 cursor-pointer items-center border bg-background px-1.5 text-xs text-muted-foreground tabular-nums outline-none transition-colors duration-(--motion-fast) ease-(--motion-ease) hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        +{hidden.length}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 gap-1 p-1">
        <PopoverTitle className="px-2 pt-1.5 pb-1 text-[0.6875rem] tracking-wider text-muted-foreground">
          {reactions.length} reactions · {people.toLocaleString()}
        </PopoverTitle>
        <ul className="max-h-72 overflow-y-auto">
          {sorted.map((r) => (
            <li key={r.emoji}>
              <button
                type="button"
                aria-pressed={!!r.mine}
                disabled={!onToggle}
                data-own-sound
                onClick={() => {
                  if (!r.mine) playUiSound('tick')
                  onToggle?.(r.emoji)
                }}
                className={cn(
                  'flex h-9 w-full cursor-pointer items-center gap-3 px-2 text-left text-sm outline-none transition-colors duration-(--motion-fast) ease-(--motion-ease) hover:bg-muted focus-visible:bg-muted disabled:cursor-default disabled:hover:bg-transparent',
                  r.mine && 'text-sidebar-primary',
                )}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {r.emoji}
                </span>
                <span className="min-w-0 flex-1 truncate capitalize">
                  {r.label}
                  {r.mine && (
                    <span className="ml-1.5 text-xs normal-case">· You</span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {r.count.toLocaleString()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/** An @mention inside a bubble. `me` marks one that names the signed-in person. */
function Mention({
  className,
  me = false,
  ...props
}: React.ComponentProps<'span'> & { me?: boolean }) {
  return (
    <span
      data-slot="mention"
      data-me={me || undefined}
      className={cn(
        'font-medium text-primary in-data-[variant=default]:text-brand-400',
        me && 'bg-sidebar-primary/15 px-0.5',
        className,
      )}
      {...props}
    />
  )
}

const RICH = /(@[\w.-]+|https?:\/\/[^\s]+)/g

/** Plain text with its @mentions and links drawn in. `me` is the signed-in username. */
function withMentions(text: string, me?: string) {
  return text.split(RICH).map((part, i) => {
    if (part.startsWith('@'))
      return (
        // biome-ignore lint/suspicious/noArrayIndexKey: the parts never reorder
        <Mention key={i} me={part.slice(1) === me}>
          {part}
        </Mention>
      )
    if (/^https?:\/\//.test(part))
      return (
        <a
          // biome-ignore lint/suspicious/noArrayIndexKey: the parts never reorder
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 wrap-anywhere hover:opacity-80"
        >
          {part}
        </a>
      )
    return part
  })
}

/** Cuts at the last space before `limit`, so a word isn't split. */
function preview(text: string, limit: number) {
  const cut = text.slice(0, limit)
  const space = cut.lastIndexOf(' ')
  return `${(space > limit * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`
}

export type BubbleMetaProps = {
  time?: string
  /** It was changed after sending: "Edited" comes before the time. */
  edited?: boolean
  /** Your own message's status: a clock, ticks or Not sent (`MessageStatusMark`). */
  status?: MessageStatus
  /** "Read at 4:56 PM", on hover or focus of the ticks. */
  statusDetail?: string
  /** A group or community chat: no sent, delivered or read ticks. */
  group?: boolean
}

/** The time in the bubble's bottom corner, as in WhatsApp: "Edited", the time and your
    message's ticks. Put it last inside the words (`BubbleContent`), or pass `meta` to
    `BubbleText`: it sits in the bottom right of the `Bubble` and keeps room for itself at
    the end of the last line, so it never covers a word. A short last line keeps the time
    beside it; a full one pushes it onto a line of its own. `overlay` sits on a photo, GIF
    or video sent on its own, white on a dark chip. `block` is a line of its own under
    something that isn't words (a link card). `inline` just flows in a row: a voice note's
    bottom row takes it (`<BubbleVoice meta={…} />`), as WhatsApp does. */
function BubbleMeta({
  time,
  edited = false,
  status,
  statusDetail,
  group = false,
  placement = 'end',
  className,
}: BubbleMetaProps & {
  placement?: 'end' | 'corner' | 'overlay' | 'block' | 'room' | 'inline'
  className?: string
}) {
  const shown = shownStatus(status, group)
  const room = placement === 'room'
  if (!time && !edited && !shown) return null
  if (placement === 'end') {
    const props = { time, edited, status, statusDetail, group }
    return (
      <>
        <BubbleMeta {...props} placement="room" />
        <BubbleMeta {...props} placement="corner" className={className} />
      </>
    )
  }
  const parts = (
    <>
      {edited && <span className="opacity-70">Edited</span>}
      {time && <time className="opacity-70">{time}</time>}
      {shown && (
        <MessageStatusMark
          status={shown}
          detail={group || room ? undefined : statusDetail}
        />
      )}
    </>
  )
  if (placement === 'block')
    return (
      <span
        data-slot="bubble-meta"
        data-placement="block"
        className={cn(
          'flex h-4 items-center justify-end gap-1 self-stretch px-2 pb-1.5 text-[0.6875rem] leading-none whitespace-nowrap',
          className,
        )}
      >
        {parts}
      </span>
    )
  return (
    <span
      data-slot={room ? 'bubble-meta-room' : 'bubble-meta'}
      data-placement={placement}
      aria-hidden={room || undefined}
      className={cn(
        'inline-flex h-4 items-center gap-1 text-[0.6875rem] leading-none whitespace-nowrap',
        // Over the menu chevron, so a one-line bubble's ticks always show.
        placement === 'corner' && 'absolute right-3 bottom-1.5 z-[3]',
        placement === 'overlay' &&
          'absolute right-1.5 bottom-1.5 z-[1] bg-black/55 px-1.5 text-white [&_[data-status=read]]:text-sidebar-primary',
        // Takes the same room as the corner copy, at the end of the last line, unseen.
        room && 'pointer-events-none invisible ms-3 select-none',
        className,
      )}
    >
      {parts}
    </span>
  )
}

/** A long message: the first `limit` characters, then Show more / Show less. Shorter text
    shows whole. Mentions and links are drawn in. With `meta`, the time and ticks sit in the
    bubble's bottom corner (`BubbleMeta`) and the last line keeps room for them. */
function BubbleText({
  text,
  me,
  limit = 320,
  meta,
  className,
}: {
  text: string
  me?: string
  limit?: number
  meta?: BubbleMetaProps
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const long = text.length > limit
  const end = meta && <BubbleMeta {...meta} />
  return (
    <BubbleContent className={className}>
      {withMentions(open || !long ? text : preview(text, limit), me)}
      {!long && end}
      {long && (
        <span className="mt-1 flex items-center">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex cursor-pointer items-center gap-1 text-xs font-semibold tracking-widest uppercase opacity-70 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {open ? 'Show less' : 'Show more'}
            <CaretDownIcon
              aria-hidden="true"
              className={cn(
                'size-3 transition-transform duration-(--motion-fast) ease-(--motion-ease)',
                open && 'rotate-180',
              )}
            />
          </button>
          {end}
        </span>
      )}
    </BubbleContent>
  )
}

export {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMenuButton,
  BubbleMeta,
  BubbleReactions,
  BubbleReply,
  BubbleText,
  bubbleVariants,
  Mention,
  withMentions,
}
