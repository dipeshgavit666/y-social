import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { ComposeBox } from './compose-box'
import { PostCard } from './post-card'
import { feed } from '@/data/mock'

const followingAuthorIds = new Set(['u-hitesh', 'u-mira', 'u-piyush'])
const following = feed.filter((p) => p.author && followingAuthorIds.has(p.author.id))

export function Feed() {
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
          {feed.map((post) => (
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
