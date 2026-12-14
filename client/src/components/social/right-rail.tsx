import {
  MagnifyingGlassIcon,
  TrendUpIcon,
  SealCheckIcon,
  DotsThreeIcon,
} from '@phosphor-icons/react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

import { GlassPanel } from './glass-panel'
import { suggestions, trends } from '@/data/mock'

function TrendingCard() {
  return (
    <GlassPanel className="rounded-2xl p-4">
      <h2 className="font-montserrat text-sm font-semibold tracking-wide text-foreground">
        Trends for you
      </h2>
      <ul className="mt-2 flex flex-col">
        {trends.map((t, i) => (
          <li key={t.title}>
            <button
              type="button"
              className="group -mx-2 flex w-[calc(100%+1rem)] flex-col items-start gap-0.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/40 dark:hover:bg-white/5"
            >
              <span className="flex w-full items-center justify-between text-[11px] text-muted-foreground">
                {t.topic}
                <span className="opacity-0 transition-opacity group-hover:opacity-100">
                  #{i + 1}
                </span>
              </span>
              <span className="font-semibold text-foreground">{t.title}</span>
              <span className="text-[11px] text-muted-foreground">
                {t.posts}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-2 text-sm text-primary hover:underline"
      >
        Show more
      </button>
    </GlassPanel>
  )
}

function WhoToFollow() {
  return (
    <GlassPanel className="rounded-2xl p-4">
      <h2 className="font-montserrat text-sm font-semibold tracking-wide text-foreground">
        Who to follow
      </h2>
      <ul className="mt-2 flex flex-col gap-1">
        {suggestions.map((u) => (
          <li
            key={u.id}
            className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/40 dark:hover:bg-white/5"
          >
            <Avatar className="ring-2 ring-white/60 dark:ring-white/10">
              <AvatarFallback
                className={cn(
                  'bg-gradient-to-br text-xs font-semibold text-white',
                  u.tint,
                )}
              >
                {u.initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="truncate text-sm font-semibold text-foreground">
                  {u.name}
                </span>
                {u.verified && (
                  <SealCheckIcon
                    weight="fill"
                    className="size-3 shrink-0 text-primary"
                  />
                )}
              </div>
              <span className="truncate text-xs text-muted-foreground">
                @{u.handle}
              </span>
            </div>
            <Button size="xs" variant="outline" className="shrink-0">
              Follow
            </Button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-2 text-sm text-primary hover:underline"
      >
        Show more
      </button>
    </GlassPanel>
  )
}

export function RightRail() {
  return (
    <aside className="sticky top-0 hidden w-[320px] shrink-0 flex-col gap-4 py-1 lg:flex">
      <GlassPanel className="rounded-full px-3 py-1.5">
        <div className="flex items-center gap-2">
          <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search"
            aria-label="Search Y Social"
            className="h-7 border-0 text-sm focus-visible:border-0"
          />
        </div>
      </GlassPanel>

      <TrendingCard />
      <WhoToFollow />

      <footer className="flex flex-wrap gap-x-3 gap-y-1 px-2 text-[11px] text-muted-foreground">
        <button type="button" className="hover:underline">
          Terms
        </button>
        <button type="button" className="hover:underline">
          Privacy
        </button>
        <button type="button" className="hover:underline">
          Cookies
        </button>
        <button type="button" className="hover:underline">
          Accessibility
        </button>
        <span className="inline-flex items-center gap-1">
          <TrendUpIcon weight="bold" className="size-3" />© 2026 Y Social
        </span>
        <span className="inline-flex items-center gap-1">
          <DotsThreeIcon weight="bold" className="size-3" /> Built with ChaiUI
        </span>
      </footer>
    </aside>
  )
}
