import {
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog'
import type * as React from 'react'
import { cn } from '@/lib/utils'
import { Sheet } from '@/components/ui/sheet'

/**
 * A panel that drops down out of the navbar: the phone menu (`Sidebar` on phones). It starts
 * as its own top bar (mark it `data-island-bar`; `--island-bar` is its height, 5rem unless
 * set), so a bar laid out like the header looks like the header growing. It opens on a spring
 * and folds up quicker, what's below the bar fading in a beat later and out first (motion.css,
 * "The phone menu"; inspired by the transitions.dev community's dynamic island). Square, full
 * width, liquid glass in the page's colours (the page shows through, blurred); as tall as its
 * contents and scrollable past the screen. A modal
 * dialog: focus stays in it, Escape and a tap outside close it.
 */
export function Island({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
  ...props
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Read by screen readers; not shown.
  title: string
  description?: string
  className?: string
  children: React.ReactNode
} & Omit<React.ComponentProps<typeof DialogContent>, 'title'>) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/20" />
      {/* Focus starts on the panel itself: no button lights up under the finger that opened it. */}
      <DialogContent
        initialFocus="content"
        data-island=""
        className={cn(
          // Liquid glass: the page shows through, blurred and a little richer, under a thin
          // light edge and a soft diagonal sheen (behind the contents: `isolate` + -z-10).
          'fixed inset-x-0 top-0 isolate z-50 flex max-h-dvh flex-col overflow-hidden bg-background/70 backdrop-blur-2xl backdrop-saturate-[1.8] text-sidebar-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.06),0_24px_48px_-24px_rgb(0_0_0/0.35)] outline-none dark:bg-[color-mix(in_srgb,color-mix(in_srgb,var(--background)_50%,var(--sidebar))_70%,transparent)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_-1px_0_rgb(255_255_255/0.05),0_24px_48px_-24px_rgb(0_0_0/0.6)]',
          // "Reduce transparency" on the device: solid, no glass.
          '[@media(prefers-reduced-transparency:reduce)]:bg-background [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none [@media(prefers-reduced-transparency:reduce)]:before:hidden dark:[@media(prefers-reduced-transparency:reduce)]:bg-[color-mix(in_srgb,var(--background)_50%,var(--sidebar))]',
          'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(118deg,rgb(255_255_255/0.28)_0%,rgb(255_255_255/0)_38%,rgb(255_255_255/0)_70%,rgb(255_255_255/0.08)_100%)] dark:before:bg-[linear-gradient(118deg,rgb(255_255_255/0.08)_0%,rgb(255_255_255/0)_38%,rgb(255_255_255/0)_70%,rgb(255_255_255/0.03)_100%)]',
          className,
        )}
        {...props}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {description && (
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
        )}
        <div data-island-body="" className="flex min-h-0 flex-1 flex-col">
          {children}
        </div>
      </DialogContent>
    </Sheet>
  )
}
