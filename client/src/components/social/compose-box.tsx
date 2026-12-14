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
import { currentUser } from '@/data/mock'

const tools = [
  { icon: ImageIcon, label: 'Add image' },
  { icon: SmileyIcon, label: 'Add emoji' },
  { icon: CalendarBlankIcon, label: 'Schedule' },
  { icon: MapPinIcon, label: 'Add location' },
]

const MAX = 280

export function ComposeBox() {
  const [value, setValue] = useState('')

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
              'bg-gradient-to-br text-sm font-semibold text-white',
              currentUser.tint,
            )}
          >
            {currentUser.initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="What is happening?"
            aria-label="Compose a post"
            className="min-h-16 border-b-transparent pt-1 text-base leading-relaxed placeholder:text-muted-foreground/70 focus-visible:border-b-transparent"
          />

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
            <div className="flex items-center gap-0.5">
              {tools.map(({ icon: Icon, label }) => (
                <Button
                  key={label}
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={label}
                  className="text-primary hover:bg-primary/10"
                >
                  <Icon className="size-[18px]" />
                </Button>
              ))}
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
              <Button size="sm" disabled={!canPost} className="gap-1.5">
                <SparkleIcon weight="fill" className="size-3.5" />
                Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  )
}
