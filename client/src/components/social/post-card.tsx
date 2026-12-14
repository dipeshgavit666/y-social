import { useState } from 'react'
import {
  ChatCircleDotsIcon,
  HeartIcon,
  RepeatIcon,
  ChartBarIcon,
  BookmarkSimpleIcon,
  DotsThreeIcon,
  SealCheckIcon,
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
import type { Post } from '@/data/mock'

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return String(n)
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
      className={cn(
        'group/action -ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-muted-foreground transition-colors',
        hoverClass,
        active && activeClass,
      )}
    >
      <span className="inline-flex *:size-[18px]">{icon}</span>
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  )
}

export function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false)
  const [reposted, setReposted] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const { author } = post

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
            {author.verified && (
              <SealCheckIcon
                weight="fill"
                className="size-3.5 shrink-0 text-primary"
              />
            )}
            <span className="truncate text-muted-foreground">
              @{author.handle}
            </span>
            <span className="text-muted-foreground">·</span>
            <time className="shrink-0 text-muted-foreground">{post.time}</time>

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
                <DropdownMenuItem>Follow @{author.handle}</DropdownMenuItem>
                <DropdownMenuItem>Mute this conversation</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  Report post
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90">
            {post.content}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-primary">
              {post.tags.map((tag) => (
                <span key={tag} className="hover:underline">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {post.media && (
            <div
              className={cn(
                'mt-3 w-full overflow-hidden rounded-xl ring-1 ring-white/40 dark:ring-white/10',
                post.media.ratio ?? 'aspect-[16/9]',
              )}
              style={{ background: post.media.gradient }}
            >
              {post.media.label && (
                <div className="flex h-full items-end p-3">
                  <span className="rounded-full bg-black/30 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                    {post.media.label}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between">
            <ActionButton
              icon={<ChatCircleDotsIcon />}
              label="Reply"
              count={formatCount(post.replies)}
              hoverClass="hover:text-sky-500 hover:bg-sky-500/10"
            />
            <ActionButton
              icon={<RepeatIcon />}
              label="Repost"
              count={formatCount(post.reposts)}
              active={reposted}
              activeClass="text-emerald-500"
              hoverClass="hover:text-emerald-500 hover:bg-emerald-500/10"
              onClick={() => setReposted((v) => !v)}
            />
            <ActionButton
              icon={<HeartIcon weight={liked ? 'fill' : 'regular'} />}
              label="Like"
              count={formatCount(post.likes + (liked ? 1 : 0))}
              active={liked}
              activeClass="text-rose-500"
              hoverClass="hover:text-rose-500 hover:bg-rose-500/10"
              onClick={() => setLiked((v) => !v)}
            />
            <ActionButton
              icon={<ChartBarIcon />}
              label="Views"
              count={post.views}
              hoverClass="hover:text-primary hover:bg-primary/10"
            />
            <ActionButton
              icon={
                <BookmarkSimpleIcon weight={bookmarked ? 'fill' : 'regular'} />
              }
              label="Bookmark"
              active={bookmarked}
              activeClass="text-primary"
              hoverClass="hover:text-primary hover:bg-primary/10"
              onClick={() => setBookmarked((v) => !v)}
            />
          </div>
        </div>
      </header>
    </GlassPanel>
  )
}

export { AvatarBubble }
