import { useEffect, useState } from 'react'
import {
  ChatCircleDotsIcon,
  HeartIcon,
  DotsThreeIcon,
  BookmarkSimpleIcon,
} from '@phosphor-icons/react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

import { GlassPanel } from './glass-panel'
import type { ApiPost, ApiUser } from '@/lib/api'
import { postTime } from '@/lib/api'

const POST_LIFETIME_MS = 24 * 60 * 60 * 1000

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return String(n)
}

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}h`
  if (m > 0) return `${m}m`
  return `${s}s`
}

function AvatarBubble({
  name,
  initials,
  tint,
  size = 'default',
}: {
  name: string
  initials: string
  tint: string
  size?: 'default' | 'lg'
}) {
  return (
    <Avatar size={size} className="shrink-0 ring-2 ring-white/60 dark:ring-white/10">
      <AvatarFallback
        className={cn(
          'bg-gradient-to-br text-sm font-semibold text-white',
          tint,
        )}
      >
        {initials}
      </AvatarFallback>
      <span className="sr-only">{name}</span>
    </Avatar>
  )
}

function ActionButton({
  icon,
  label,
  count,
  active,
  activeClass,
  hoverClass,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  count?: number | string
  active?: boolean
  activeClass?: string
  hoverClass: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      disabled={!onClick}
      className={cn(
        'group/action -ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-muted-foreground transition-colors disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-muted-foreground',
        hoverClass,
        active && activeClass,
      )}
    >
      <span className="inline-flex *:size-[18px]">{icon}</span>
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  )
}

function TimeLeftRing({
  createdAt,
  lifetimeMs,
}: {
  createdAt: number
  lifetimeMs: number
}) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const remaining = Math.max(0, createdAt + lifetimeMs - now)
  const ratio = Math.max(0, Math.min(1, remaining / lifetimeMs))
  const size = 28
  const stroke = 2.5
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c * (1 - ratio)
  const urgent = remaining <= 60 * 60 * 1000
  const label = remaining > 0 ? `Deletes in ${formatRemaining(remaining)}` : 'Expiring soon'

  return (
    <div
      className="group/time relative -mr-1 inline-flex items-center justify-center rounded-full px-1 py-1"
      aria-label={label}
      title={label}
      role="img"
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-foreground/10"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className={cn(
            'transition-[stroke-dashoffset] duration-700 ease-linear',
            urgent ? 'stroke-amber-500' : 'stroke-primary',
          )}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center justify-center text-[8px] font-semibold tabular-nums',
          urgent ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground',
        )}
      >
        {remaining > 0 ? formatRemaining(remaining) : '0s'}
      </span>
    </div>
  )
}

export function PostCard({ post, currentUser, onLike, onDelete }: { post: ApiPost; currentUser: ApiUser | null; onLike: () => void; onDelete: () => void }) {
  const [bookmarked, setBookmarked] = useState(false)
  const author = {
    name: `@${post.owner.username}`,
    handle: post.owner.username,
    initials: post.owner.username.slice(0, 2).toUpperCase(),
    tint: 'from-orange-400 to-rose-500',
  }
  const createdAt = new Date(post.createdAt).getTime()
  const isOwner = currentUser?.id === post.owner._id

  return (
    <GlassPanel as="article" interactive className="rounded-2xl px-4 py-4 sm:px-5">
      <header className="flex items-start gap-3">
        <AvatarBubble
          name={author.name}
          initials={author.initials}
          tint={author.tint}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm">
            <span className="truncate font-semibold text-foreground">
              {author.name}
            </span>
            <span className="truncate text-muted-foreground">
              @{author.handle}
            </span>
            <span className="text-muted-foreground">·</span>
            <time className="shrink-0 text-muted-foreground" dateTime={post.createdAt}>{postTime(post.createdAt)}</time>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="ml-auto text-muted-foreground"
                    aria-label="Post options"
                  />
                }
              >
                <DotsThreeIcon weight="bold" className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setBookmarked((v) => !v)}>
                  <BookmarkSimpleIcon weight={bookmarked ? 'fill' : 'regular'} />
                  {bookmarked ? 'Remove bookmark' : 'Bookmark'}
                </DropdownMenuItem>
                {isOwner && <><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" onClick={onDelete}>Delete post</DropdownMenuItem></>}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90">
            {post.content}
          </p>

          <div className="mt-3 flex items-center justify-between">
            <ActionButton
              icon={<ChatCircleDotsIcon />}
              label="Reply"
              count={formatCount(post.repliesCount)}
              hoverClass="hover:text-sky-500 hover:bg-sky-500/10"
            />
            <ActionButton
              icon={<HeartIcon weight={post.isLiked ? 'fill' : 'regular'} />}
              label="Like"
              count={formatCount(post.likesCount)}
              active={post.isLiked}
              activeClass="text-rose-500"
              hoverClass="hover:text-rose-500 hover:bg-rose-500/10"
              onClick={onLike}
            />
            <TimeLeftRing createdAt={createdAt} lifetimeMs={POST_LIFETIME_MS} />
          </div>
        </div>
      </header>
    </GlassPanel>
  )
}

export { AvatarBubble }
