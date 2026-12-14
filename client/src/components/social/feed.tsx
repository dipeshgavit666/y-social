import { useEffect, useState } from 'react'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { ComposeBox } from './compose-box'
import { PostCard } from './post-card'
import { feed } from '@/data/mock'

const POST_LIFETIME_MS = 24 * 60 * 60 * 1000
const followingAuthorIds = new Set(['u-hitesh', 'u-mira', 'u-piyush'])

export function Feed() {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const active = feed.filter((p) => now - p.createdAt < POST_LIFETIME_MS)
  const following = active.filter(
    (p) => p.author && followingAuthorIds.has(p.author.id),
  )
  return (
    <section className="flex flex-col gap-4">
      <ComposeBox />

      <Tabs defaultValue="for-you" className="gap-4">
        <div className="sticky top-0 z-20">
          <div className="rounded-xl border border-white/40 bg-white/40 px-1 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="for-you" className="px-4">
                For you
              </TabsTrigger>
              <TabsTrigger value="following" className="px-4">
                Following
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="for-you" className="flex flex-col gap-4">
          {active.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </TabsContent>

        <TabsContent value="following" className="flex flex-col gap-4">
          {following.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </TabsContent>
      </Tabs>
    </section>
  )
}
