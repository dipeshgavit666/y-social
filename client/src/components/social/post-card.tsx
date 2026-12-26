import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ChatCircleDotsIcon,
  HeartIcon,
  DotsThreeIcon,
  BookmarkSimpleIcon,
} from '@phosphor-icons/react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { api, postTime } from '@/lib/api'
import { Textarea } from '@/components/ui/textarea'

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
  profilePicture,
  size = 'default',
}: {
  name: string
  initials: string
  tint: string
  profilePicture?: string
  size?: 'default' | 'lg'
}) {
  return (
    <Avatar size={size} className="shrink-0 ring-2 ring-white/60 dark:ring-white/10">
      {profilePicture && <AvatarImage src={profilePicture} alt={name} />}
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

export function PostCard({ post, currentUser, onLike, onDelete, bookmarked = false, onBookmark }: { post: ApiPost; currentUser: ApiUser | null; onLike: () => void; onDelete: () => void; bookmarked?: boolean; onBookmark?: () => void }) {
  const [localBookmarked, setLocalBookmarked] = useState(() => { try { return (JSON.parse(localStorage.getItem('ysocial.bookmarks.v1') ?? '[]') as string[]).includes(post._id) } catch { return false } })
  const [showReplies, setShowReplies] = useState(false)
  const [replies, setReplies] = useState<ApiPost[]>([])
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const isBookmarked = bookmarked || localBookmarked
  function toggleBookmark() {
    const ids = (() => { try { return JSON.parse(localStorage.getItem('ysocial.bookmarks.v1') ?? '[]') as string[] } catch { return [] } })()
    const next = ids.includes(post._id) ? ids.filter(id => id !== post._id) : [...ids, post._id]
    localStorage.setItem('ysocial.bookmarks.v1', JSON.stringify(next)); setLocalBookmarked(next.includes(post._id)); onBookmark?.(); window.dispatchEvent(new Event('ysocial:bookmarks'))
  }
  async function toggleReplies() {
    const next = !showReplies; setShowReplies(next)
    if (next && replies.length === 0 && post.repliesCount > 0) {
      try { const result = await api.replies(post._id); setReplies(result.replies) } catch (error) { setReplyError(error instanceof Error ? error.message : 'Could not load replies.') }
    }
  }
  async function sendReply() {
    if (!currentUser) { setReplyError('Sign in to reply.'); return }
    if (!replyText.trim()) return
    setSendingReply(true); setReplyError('')
    try { const result = await api.createReply(post._id, replyText.trim()); setReplies(current => [result.reply, ...current]); setReplyText('') }
    catch (error) { setReplyError(error instanceof Error ? error.message : 'Could not send reply.') }
    finally { setSendingReply(false) }
  }
  const author = {
    name: `@${post.owner.username}`,
    handle: post.owner.username,
    initials: post.owner.username.slice(0, 2).toUpperCase(),
    tint: 'from-orange-400 to-rose-500',
    profilePicture: post.owner.profilePicture,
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
          profilePicture={author.profilePicture}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm">
            <Link to={`/profile/${author.handle}`} className="truncate font-semibold text-foreground hover:underline">
              {author.name}
            </Link>
            <Link to={`/profile/${author.handle}`} className="truncate text-muted-foreground hover:underline">
              @{author.handle}
            </Link>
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
                <DropdownMenuItem onClick={toggleBookmark}>
                  <BookmarkSimpleIcon weight={isBookmarked ? 'fill' : 'regular'} />
                  {isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                </DropdownMenuItem>
                {isOwner && <><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" onClick={onDelete}>Delete post</DropdownMenuItem></>}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {post.content && <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90">{post.content}</p>}
          {post.imageUrl && <a href={post.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-border/50"><img src={post.imageUrl} alt={`Image posted by @${post.owner.username}`} loading="lazy" className="max-h-[32rem] w-full object-contain bg-black/[0.03] dark:bg-white/[0.03]" /></a>}

          <div className="mt-3 flex items-center justify-between">
            <ActionButton
              icon={<ChatCircleDotsIcon />}
              label="Reply"
              count={formatCount(post.repliesCount)}
              hoverClass="hover:text-sky-500 hover:bg-sky-500/10"
              onClick={() => void toggleReplies()}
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
          {showReplies && <div className="mt-3 border-t border-border/60 pt-3">
            <div className="flex flex-col gap-2">{replies.map(reply => <div key={reply._id} className="rounded-xl bg-muted/50 px-3 py-2"><span className="text-xs font-semibold">@{reply.owner.username}</span><p className="mt-1 whitespace-pre-wrap text-sm">{reply.content}</p></div>)}</div>
            {post.repliesCount > replies.length && <button className="mt-2 text-xs text-primary hover:underline" onClick={() => void api.replies(post._id).then(result => setReplies(result.replies)).catch(error => setReplyError(error instanceof Error ? error.message : 'Could not load replies.'))}>Load replies</button>}
            <div className="mt-3 flex items-end gap-2"><Textarea value={replyText} onChange={event => setReplyText(event.target.value)} maxLength={3000} placeholder={currentUser ? 'Write a reply…' : 'Sign in to reply'} className="min-h-10 flex-1"/><Button size="sm" disabled={!replyText.trim() || sendingReply} onClick={() => void sendReply()}>{sendingReply ? 'Sending…' : 'Reply'}</Button></div>
            {replyError && <p role="alert" className="mt-2 text-xs text-destructive">{replyError}</p>}
          </div>}
        </div>
      </header>
    </GlassPanel>
  )
}

export { AvatarBubble }
