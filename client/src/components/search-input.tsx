import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { cn } from '@/lib/utils'

/**
 * The search box above every list. ⌘K (Ctrl+K elsewhere) jumps to it. Debounce the value with
 * `useDebounce` before it goes to the server.
 */
export function DataTableSearch({
  value,
  onChange,
  placeholder = 'Search…',
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isMac, setIsMac] = useState(true)

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.userAgent))
  }, [])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <InputGroup
      className={cn('mb-0.5 min-w-0 flex-1 sm:max-w-md sm:min-w-56', className)}
    >
      <InputGroupInput
        ref={inputRef}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <InputGroupAddon>
        <MagnifyingGlassIcon className="text-muted-foreground size-4" />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end" className="max-sm:hidden">
        <Kbd>{isMac ? '⌘K' : '⌃K'}</Kbd>
      </InputGroupAddon>
    </InputGroup>
  )
}
