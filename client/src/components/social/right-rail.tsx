import { ClockCountdownIcon, SparkleIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { GlassPanel } from './glass-panel'
import type { ApiUser } from '@/lib/api'

export function RightRail({ user, onSignIn }: { user: ApiUser | null; onSignIn: () => void }) {
  return (
    <aside className="sticky top-0 hidden w-[320px] shrink-0 flex-col gap-4 py-1 lg:flex">
      <GlassPanel className="rounded-2xl p-5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><ClockCountdownIcon weight="duotone" className="size-5" /></div>
        <h2 className="mt-3 font-montserrat text-sm font-semibold tracking-wide text-foreground">A little more present</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Posts stay in the feed for 24 hours, then the cleanup job removes them. The clock on each post shows how much time is left.</p>
      </GlassPanel>
      {!user && <GlassPanel className="rounded-2xl p-5">
        <div className="flex items-center gap-2 text-primary"><SparkleIcon weight="fill" className="size-4" /><h2 className="font-montserrat text-sm font-semibold text-foreground">Join the conversation</h2></div>
        <p className="mt-2 text-sm text-muted-foreground">Create an account with a username and password to post and like.</p>
        <Button className="mt-4 w-full" onClick={onSignIn}>Sign in</Button>
      </GlassPanel>}
      <GlassPanel className="rounded-2xl p-4">
        <h2 className="font-montserrat text-sm font-semibold text-foreground">Connect with the developer</h2>
        <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
          <a href="https://github.com/dipeshgavit666" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">GitHub</a>
          <a href="https://x.com/0xReigen_dev" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">X</a>
        </div>
      </GlassPanel>
      <footer className="flex flex-wrap gap-x-3 gap-y-1 px-2 text-[11px] text-muted-foreground"><span>© 2026 Y Social</span><span>Posts expire after 24 hours</span></footer>
    </aside>
  )
}
