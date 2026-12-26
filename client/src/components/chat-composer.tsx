import {
  ArrowBendUpLeftIcon,
  PencilSimpleIcon,
  XIcon,
} from '@phosphor-icons/react'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/* The chat's composer, laid out as WhatsApp does; the same in a 1:1 chat and a community.
   The screen brings the behaviour (what + attaches, the picker, sending, recording); these
   parts only place it.

   On a phone: `[+]  [ words … 🙂 ]  [🎤]`: the attach button, then the field (the words
   with the media button inside it, on the right), then the record or send button.
   On a large screen it all becomes one bar, `[+ 🙂  words …  🎤]`: the field's line runs
   under the whole bar and the media button moves to the front, next to +.

   It wears the app's field look, an underline, so it reads as one field, never a box
   drawn for the chat.

     <ChatComposer
       onSubmit={send}
       above={replyTo && <ChatComposerQuote kind="reply" title="Replying to Riya" onCancel={…}>…</ChatComposerQuote>}
     >
       <AttachButton />
       <ChatComposerField>
         <Textarea data-composer-input … />
         <ChatComposerMedia><MediaButton /></ChatComposerMedia>
       </ChatComposerField>
       <SendOrRecordButton />
     </ChatComposer>

   Put `data-composer-input` on the Textarea: the field draws the line, so the text loses
   its own. While recording, put the recording bar inside the field in place of the words
   (`<ChatRecordingBar className="h-auto self-stretch" />`): same field, same height. */

function ChatComposer({
  className,
  above,
  ...props
}: React.ComponentProps<'form'> & {
  /** What sits just over the bar and lines up with it: the reply or edit bar, the files
      about to be sent. */
  above?: React.ReactNode
}) {
  return (
    // The chat's foot: the thread's own gutter at the sides (so the bar lines up with the
    // messages, as wide as they can go), a little air above and more below.
    <div
      data-slot="chat-composer-dock"
      // The app's font wherever it sits: an inherited mono stops here, as at a message.
      data-own-type
      className="flex shrink-0 flex-col gap-2 px-4 pt-2 pb-4 font-sans sm:px-6"
    >
      {above}
      <form
        data-slot="chat-composer"
        className={cn(
          // Its buttons' icons are 1.25rem, as big as WhatsApp's, not the 1rem of a toolbar.
          'relative flex items-end gap-1 [&_[data-slot=button]_svg]:size-5!',
          // The + (`data-composer-attach`) pulled out by its own inset, so its icon starts
          // where the line does.
          '[&_[data-composer-attach]]:-ml-2',
          // The mic or send (the bar's last button) the same at the other end.
          '[&>[data-slot=button]:last-child]:-mr-2',
          // One bar on a large screen: the line goes under all of it, + and the mic flush
          // with its ends.
          'lg:border lg:border-transparent lg:border-b-input lg:py-1 lg:transition-[border-color] lg:focus-within:border-b-ring',
          className,
        )}
        {...props}
      />
    </div>
  )
}

/** The words and the media button: its own field on a phone, part of the bar on a large
    screen. */
function ChatComposerField({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="chat-composer-field"
      className={cn(
        // One height whatever it holds (words, or the recording bar): a button's 2.25rem,
        // the words' one line centred in it, so nothing jumps and nothing sits low.
        '[&_[data-composer-input]]:min-h-9 [&_[data-composer-input]]:py-2 [&_[data-composer-input]]:leading-5',
        // The recording bar takes the words' exact height (one line, its padding and
        // border: 2.375rem).
        '[&_[data-slot=chat-recording-bar]]:min-h-[2.375rem]',
        'flex min-h-9 min-w-0 flex-1 items-end border border-transparent border-b-input transition-[border-color] focus-within:border-b-ring',
        'lg:border-b-transparent lg:focus-within:border-b-transparent',
        // The text inside is just text: the field (or the bar) draws the line.
        '[&_[data-composer-input]]:border-b-transparent [&_[data-composer-input]]:focus-visible:border-b-transparent',
        className,
      )}
      {...props}
    />
  )
}

/** The media (emoji and GIF) button's place: inside the field on its right on a phone, at
    the front of the bar (after +) on a large screen. */
function ChatComposerMedia({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="chat-composer-media"
      // Right after + on a large screen, with no gap between them.
      className={cn(
        'flex shrink-0 order-last lg:order-first lg:-ml-2',
        className,
      )}
      {...props}
    />
  )
}

/** Over the bar (`above`): the message you are replying to or editing, with a way out.
    `title` says which ("Replying to Riya"), `children` is the message, cut to one line. */
function ChatComposerQuote({
  kind,
  title,
  onCancel,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  kind: 'reply' | 'edit'
  title: React.ReactNode
  onCancel: () => void
}) {
  const Icon = kind === 'edit' ? PencilSimpleIcon : ArrowBendUpLeftIcon
  return (
    <div
      data-slot="chat-composer-quote"
      data-kind={kind}
      className={cn(
        'flex items-center gap-2 bg-muted/50 px-3 py-2 text-xs',
        className,
      )}
      {...props}
    >
      <Icon
        className="size-4 shrink-0 text-sidebar-primary"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium uppercase">{title}</p>
        <p className="truncate text-muted-foreground">{children}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={
          kind === 'edit' ? 'Cancel editing (Esc)' : 'Cancel reply (Esc)'
        }
        title="Cancel (Esc)"
        onClick={onCancel}
      >
        <XIcon />
      </Button>
    </div>
  )
}

export { ChatComposer, ChatComposerField, ChatComposerMedia, ChatComposerQuote }
