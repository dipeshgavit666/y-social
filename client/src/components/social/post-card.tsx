import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ChatCircleDotsIcon,
  HeartIcon,
  DotsThreeIcon,
} from '@phosphor-icons/react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

import { GlassPanel } from './glass-panel'
import type { ApiPost, ApiReply, ApiUser } from '@/lib/api'
import { api, postTime, replyAsPost } from '@/lib/api'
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

export function PostCard({ post, currentUser, onLike, onDelete, compact = false }: { post: ApiPost; currentUser: ApiUser | null; onLike: () => void; onDelete?: () => void; compact?: boolean }) {
  const [showReplies, setShowReplies] = useState(false)
  const [replies, setReplies] = useState<ApiReply[]>([])
  const [replyCount, setReplyCount] = useState<number | undefined>(post.repliesCount)
  const [replyPage, setReplyPage] = useState(0)
  const [hasMoreReplies, setHasMoreReplies] = useState(false)
  const [loadingReplies, setLoadingReplies] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  useEffect(() => { setReplyCount(post.repliesCount) }, [post._id, post.repliesCount])
  async function loadReplies(page: number) {
    setLoadingReplies(true); setReplyError('')
    try {
      const result = await api.replies(post._id, page)
      setReplies(current => {
        if (page === 1) return result.replies
        const seen = new Set(current.map(reply => reply._id))
        return [...current, ...result.replies.filter(reply => !seen.has(reply._id))]
      })
      setReplyCount(result.pagination.total)
      setReplyPage(result.pagination.page)
      setHasMoreReplies(result.pagination.hasMore)
    } catch (error) { setReplyError(error instanceof Error ? error.message : 'Could not load replies.') }
    finally { setLoadingReplies(false) }
  }
  async function toggleReplies() {
    const next = !showReplies; setShowReplies(next)
    if (next && replyPage === 0 && !loadingReplies) await loadReplies(1)
  }
  async function sendReply() {
    if (!currentUser) { setReplyError('Sign in to reply.'); return }
    if (!replyText.trim()) return
    setSendingReply(true); setReplyError('')
    try { const result = await api.createReply(post._id, replyText.trim()); setReplies(current => [result.reply, ...current.filter(reply => reply._id !== result.reply._id)]); setReplyCount(current => (current ?? 0) + 1); setReplyText('') }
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

  const content = (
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
            <span className="text-muted-foreground">·</span>
            <time className="shrink-0 text-muted-foreground" dateTime={post.createdAt}>{postTime(post.createdAt)}</time>

            {isOwner && onDelete && <DropdownMenu>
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
                <DropdownMenuItem variant="destructive" onClick={onDelete}>Delete post</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>}
          </div>

          {post.content && <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90">{post.content}</p>}
          {post.imageUrl && <a href={post.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-border/50"><img src={post.imageUrl} alt={`Image posted by @${post.owner.username}`} loading="lazy" className="max-h-[32rem] w-full object-contain bg-black/[0.03] dark:bg-white/[0.03]" /></a>}

          <div className="mt-3 flex items-center justify-between">
            <ActionButton
              icon={<ChatCircleDotsIcon />}
              label="Reply"
              count={replyCount === undefined ? undefined : formatCount(replyCount)}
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
          {showReplies && <div className={cn('mt-3 border-t border-border/50 pt-2', compact && '-ml-7 border-t-0 border-l border-border/60 pl-3 pt-0')}>
            <div className="divide-y divide-border/40">{replies.map(reply => <ReplyCard key={reply._id} reply={reply} currentUser={currentUser} onDeleted={() => { setReplies(current => current.filter(item => item._id !== reply._id)); setReplyCount(current => current === undefined ? undefined : Math.max(0, current - 1)); void loadReplies(1) }} />)}</div>
            {loadingReplies && <p className="mt-2 text-xs text-muted-foreground">Loading replies…</p>}
            {hasMoreReplies && <button className="mt-2 text-xs text-primary hover:underline disabled:opacity-50" disabled={loadingReplies} onClick={() => void loadReplies(replyPage + 1)}>Load more replies</button>}
            <div className="mt-3 flex items-end gap-2"><Textarea value={replyText} onChange={event => setReplyText(event.target.value)} maxLength={3000} placeholder={currentUser ? 'Write a reply…' : 'Sign in to reply'} className="min-h-10 flex-1"/><Button size="sm" disabled={!replyText.trim() || sendingReply || loadingReplies || replyPage === 0} onClick={() => void sendReply()}>{sendingReply ? 'Sending…' : 'Reply'}</Button></div>
            {replyError && <p role="alert" className="mt-2 text-xs text-destructive">{replyError}</p>}
            {replyError && replyPage === 0 && <button className="mt-1 text-xs text-primary underline" disabled={loadingReplies} onClick={() => void loadReplies(1)}>Retry loading replies</button>}
          </div>}
        </div>
      </header>
  )
  return compact
    ? <article className="min-w-0 py-3">{content}</article>
    : <GlassPanel as="article" interactive className="rounded-2xl px-4 py-4 sm:px-5">{content}</GlassPanel>
}

export function ReplyCard({ reply, currentUser, onDeleted }: { reply: ApiReply; currentUser: ApiUser | null; onDeleted: () => void }) {
  const [post, setPost] = useState(() => replyAsPost(reply, currentUser?.id))
  const [error, setError] = useState('')
  useEffect(() => { setPost(replyAsPost(reply, currentUser?.id)) }, [reply, currentUser?.id])
  async function like() {
    if (!currentUser) { setError('Sign in to like a reply.'); return }
    try { const result = await api.like(reply._id); setPost(current => ({ ...current, likesCount: result.likesCount, isLiked: result.isLiked })); setError('') }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not like this reply.') }
  }
  async function remove() {
    try { await api.deletePost(reply._id); onDeleted() }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete this reply.') }
  }
  return <div className="min-w-0"><PostCard post={post} currentUser={currentUser} onLike={() => void like()} onDelete={currentUser?.id === reply.owner._id ? () => void remove() : undefined} compact />{error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}</div>
}

export { AvatarBubble }
