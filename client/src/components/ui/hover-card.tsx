import {
  HoverCardContent as HoverCardContentPrimitive,
  HoverCard as HoverCardPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
} from '@ui-sdk/react/hover-card'
import type * as React from 'react'
import type { UiProps } from '@/lib/ui-props'
import { cn } from '@/lib/utils'

/**
 * A card that opens while a link is hovered or focused: a person's details beside their
 * handle, a batch's dates beside its name. Only for extra detail; anything needed to act
 * belongs on the page (nothing hovers on a phone, where a tap follows the link).
 */
function HoverCard(props: React.ComponentProps<typeof HoverCardPrimitive>) {
  return <HoverCardPrimitive {...props} />
}

function HoverCardTrigger({
  className,
  ...props
}: UiProps<typeof HoverCardTriggerPrimitive>) {
  return (
    <HoverCardTriggerPrimitive
      className={cn(
        'font-medium text-foreground underline decoration-dotted decoration-muted-foreground underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
      {...props}
    />
  )
}

function HoverCardContent({
  className,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  ...props
}: UiProps<typeof HoverCardContentPrimitive>) {
  return (
    <HoverCardContentPrimitive
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        'z-50 w-72 origin-(--transform-origin) rounded-none bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden',
        className,
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
