import type * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * The liquid-glass surface: a translucent frosted panel that lets the warm backdrop
 * glow through, with a bright top edge and a soft underside shadow so it reads as a
 * sheet of glass rather than fog. Every social card, the composer and the rails sit
 * on one of these. Square like the rest of Masterji, split into a thin sheen layer.
 */
export function GlassPanel({
  className,
  children,
  as: Tag = 'div',
  interactive = false,
  ...props
}: {
  className?: string
  children?: React.ReactNode
  as?: 'div' | 'section' | 'article' | 'aside'
  interactive?: boolean
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Tag
      className={cn(
        'relative isolate overflow-hidden border border-white/50 bg-white/45 backdrop-blur-xl backdrop-saturate-150',
        'shadow-[inset_0_1px_0_rgb(255_255_255/0.6),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-28px_rgb(60_40_20/0.35)]',
        'dark:border-white/10 dark:bg-white/[0.045]',
        'dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(255_255_255/0.03),0_18px_44px_-28px_rgb(0_0_0/0.75)]',
        'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(125deg,rgb(255_255_255/0.4)_0%,rgb(255_255_255/0)_36%,rgb(255_255_255/0)_68%,rgb(255_255_255/0.12)_100%)]',
        'dark:before:bg-[linear-gradient(125deg,rgb(255_255_255/0.1)_0%,rgb(255_255_255/0)_36%,rgb(255_255_255/0)_68%,rgb(255_255_255/0.04)_100%)]',
        '[@media(prefers-reduced-transparency:reduce)]:bg-card [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none [@media(prefers-reduced-transparency:reduce)]:before:hidden',
        interactive &&
          'transition-[background-color,border-color,box-shadow,transform] duration-300 hover:border-white/70 hover:bg-white/60 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.05),0_22px_50px_-26px_rgb(60_40_20/0.45)] dark:hover:border-white/15 dark:hover:bg-white/[0.07]',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
