import { Marker, MarkerContent } from '@/components/ui/marker'

/** "Riya is typing…" under the last message, after three dots that rise in turn. Names are first names; three or more collapse. */
export function ChatTyping({ names }: { names: string[] }) {
  if (names.length === 0) return null
  const who =
    names.length === 1
      ? names[0]
      : names.length === 2
        ? `${names[0]} and ${names[1]}`
        : `${names[0]} and ${names.length - 1} others`
  return (
    <Marker
      role="status"
      data-own-type
      className="font-sans normal-case tracking-normal"
    >
      <span
        data-slot="chat-typing-dots"
        aria-hidden="true"
        className="inline-flex items-center gap-0.5"
      >
        <span className="size-1 bg-current" />
        <span className="size-1 bg-current" />
        <span className="size-1 bg-current" />
      </span>
      <MarkerContent>
        <span className="font-medium">{who}</span>{' '}
        {names.length === 1 ? 'is' : 'are'} typing…
      </MarkerContent>
    </Marker>
  )
}
