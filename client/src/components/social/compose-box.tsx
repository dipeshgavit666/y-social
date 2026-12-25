import { useState } from 'react'
import {
  ImageIcon,
  SmileyIcon,
  CalendarBlankIcon,
  MapPinIcon,
  SparkleIcon,
} from '@phosphor-icons/react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

import { GlassPanel } from './glass-panel'
import type { ApiUser } from '@/lib/api'

const tools = [
  { icon: ImageIcon, label: 'Add image' },
  { icon: SmileyIcon, label: 'Add emoji' },
  { icon: CalendarBlankIcon, label: 'Schedule' },
  { icon: MapPinIcon, label: 'Add location' },
]

const MAX = 3000

export function ComposeBox({ user, onSignIn, onPost }: { user: ApiUser | null; onSignIn: () => void; onPost: (content: string) => Promise<boolean> | boolean }) {
  const [value, setValue] = useState('')
  const [posting, setPosting] = useState(false)

  const remaining = MAX - value.length
  const over = remaining < 0
  const pct = Math.min((value.length / MAX) * 100, 100)
  const canPost = value.trim().length > 0 && !over

  return (
    <GlassPanel className="rounded-2xl px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        <Avatar size="lg" className="ring-2 ring-white/60 dark:ring-white/10">
          <AvatarFallback
            className={cn(
              'bg-gradient-to-br from-orange-400 to-rose-500 text-sm font-semibold text-white',
            )}
          >
            {user?.username.slice(0, 2).toUpperCase() ?? '?'}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={user ? "What's happening?" : 'Sign in to share a post'}
            aria-label="Compose a post"
            disabled={!user || posting}
            className="min-h-16 border-b-transparent pt-1 text-base leading-relaxed placeholder:text-muted-foreground/70 focus-visible:border-b-transparent"
          />

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {tools.slice(0, 1).map(({ icon: Icon, label }) => <Icon key={label} aria-label={label} className="size-[18px] text-primary" />)}
              <span>Disappears in 24 hours</span>
            </div>

            <div className="flex items-center gap-3">
              {value.length > 0 && (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-xs tabular-nums',
                      over
                        ? 'text-destructive'
                        : remaining <= 20
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-muted-foreground',
                    )}
                  >
                    {remaining}
                  </span>
                  <svg
                    className="size-5 -rotate-90"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      strokeWidth="2"
                      className="stroke-border"
                    />
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={`${(pct / 100) * 50.27} 50.27`}
                      className={cn(
                        over
                          ? 'stroke-destructive'
                          : remaining <= 20
                            ? 'stroke-amber-500'
                            : 'stroke-primary',
                      )}
                    />
                  </svg>
                </div>
              )}
              <Button size="sm" disabled={!canPost || posting || !user} onClick={async () => { setPosting(true); try { if (await onPost(value.trim())) setValue('') } finally { setPosting(false) } }} className="gap-1.5">
                <SparkleIcon weight="fill" className="size-3.5" />
                {posting ? 'Posting…' : 'Post'}
              </Button>
              {!user && <Button size="sm" variant="outline" onClick={onSignIn}>Sign in</Button>}
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  )
}
