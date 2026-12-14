import { XIcon } from '@phosphor-icons/react'
import {
  DialogBackdrop as SheetBackdrop,
  DialogClose as SheetClosePrimitive,
  DialogContent as SheetContentPrimitive,
  DialogDescription as SheetDescriptionPrimitive,
  Dialog as SheetPrimitive,
  DialogTitle as SheetTitlePrimitive,
  DialogTrigger as SheetTriggerPrimitive,
} from '@ui-sdk/react/dialog'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { usePopupContainer } from '@/lib/popup-container'
import type { UiProps } from '@/lib/ui-props'
import { cn } from '@/lib/utils'

function Sheet(props: React.ComponentProps<typeof SheetPrimitive>) {
  const container = usePopupContainer()
  return <SheetPrimitive container={container} {...props} />
}

function SheetTrigger(props: UiProps<typeof SheetTriggerPrimitive>) {
  return <SheetTriggerPrimitive {...props} />
}

function SheetClose(props: UiProps<typeof SheetClosePrimitive>) {
  return <SheetClosePrimitive {...props} />
}

function SheetOverlay({ className, ...props }: UiProps<typeof SheetBackdrop>) {
  return (
    <SheetBackdrop
      className={cn(
        'fixed inset-0 z-50 bg-black/20 supports-backdrop-filter:backdrop-blur-sm',
        className,
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: UiProps<typeof SheetContentPrimitive> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
}) {
  return (
    <>
      <SheetOverlay />
      <SheetContentPrimitive
        data-side={side}
        className={cn(
          'fixed z-50 flex flex-col bg-popover bg-clip-padding text-sm text-popover-foreground shadow-md data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:top-auto data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:right-auto data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:left-auto data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:bottom-auto data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm',
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetClosePrimitive
            render={
              <Button
                variant="ghost"
                className="absolute top-4 right-4 bg-secondary"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetClosePrimitive>
        )}
      </SheetContentPrimitive>
    </>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn('flex flex-col gap-1.5 p-8', className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-2 p-8', className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: UiProps<typeof SheetTitlePrimitive>) {
  return (
    <SheetTitlePrimitive
      className={cn(
        'font-heading text-lg font-semibold tracking-wider text-foreground uppercase',
        className,
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: UiProps<typeof SheetDescriptionPrimitive>) {
  return (
    <SheetDescriptionPrimitive
      className={cn(
        'mt-0.5 text-sm leading-relaxed text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
}
