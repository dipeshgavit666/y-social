import { useCallback, useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ComposeBox } from './compose-box'
import { PostCard } from './post-card'
import { api, type ApiPost, type ApiUser } from '@/lib/api'

export function Feed({ user, onSignIn }: { user: ApiUser | null; onSignIn: () => void }) {
  const [posts, setPosts] = useState<ApiPost[]>([])
  const [followingPosts, setFollowingPosts] = useState<ApiPost[]>([])
  const [loading, setLoading] = useState(true)
  const [followingLoading, setFollowingLoading] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('for-you')

  const refresh = useCallback(async () => {
    setError('')
    try {
      const result = await api.feed()
      setPosts(result.posts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load posts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => {
    const id = window.setInterval(() => void refresh(), 60_000)
    return () => window.clearInterval(id)
  }, [refresh])

  const refreshFollowing = useCallback(async () => {
    if (!user) { setFollowingPosts([]); return }
    setFollowingLoading(true)
    try {
      const result = await api.followingFeed()
      setFollowingPosts(result.posts)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your following feed.')
    } finally {
      setFollowingLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (tab === 'following') void refreshFollowing()
  }, [tab, refreshFollowing])

  useEffect(() => {
    if (tab !== 'following') return
    const id = window.setInterval(() => void refreshFollowing(), 60_000)
    return () => window.clearInterval(id)
  }, [tab, refreshFollowing])

  async function createPost(content: string, image?: File): Promise<boolean> {
    if (!user) { onSignIn(); return false }
    try {
      const result = await api.createPost(content, image)
      setPosts((current) => [result.post, ...current])
      setFollowingPosts((current) => [result.post, ...current])
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish your post.')
      return false
    }
  }

  async function toggleLike(post: ApiPost) {
    if (!user) return onSignIn()
    try {
      const result = await api.like(post._id)
      setPosts((current) => current.map((item) => item._id === post._id
        ? { ...item, isLiked: result.isLiked, likesCount: result.likesCount }
        : item))
      setFollowingPosts((current) => current.map((item) => item._id === post._id
        ? { ...item, isLiked: result.isLiked, likesCount: result.likesCount }
        : item))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update like.')
    }
  }

  async function deletePost(post: ApiPost) {
    try {
      await api.deletePost(post._id)
      setPosts((current) => current.filter((item) => item._id !== post._id))
      setFollowingPosts((current) => current.filter((item) => item._id !== post._id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post.')
    }
  }

  const visiblePosts = tab === 'following' ? followingPosts : posts

  return (
    <section className="flex flex-col gap-4">
      <ComposeBox user={user} onSignIn={onSignIn} onPost={createPost} />
      {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}

      <Tabs value={tab} onValueChange={(value) => { if (value) setTab(value) }} className="gap-4">
        <div className="sticky top-0 z-20">
          <div className="rounded-xl border border-white/40 bg-white/40 px-1 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="for-you" className="px-4">For you</TabsTrigger>
              <TabsTrigger value="following" className="px-4">Following</TabsTrigger>
            </TabsList>
          </div>
        </div>
        <TabsContent value="for-you" className="flex flex-col gap-4">
          {loading ? <div className="py-12 text-center text-sm text-muted-foreground">Loading the latest posts…</div> : null}
          {!loading && visiblePosts.length === 0 && <div className="rounded-2xl border border-border/60 bg-white/30 px-5 py-10 text-center dark:bg-white/[0.03]"><p className="font-medium">It’s quiet in here.</p><p className="mt-1 text-sm text-muted-foreground">Be the first to share something. Posts disappear after 24 hours.</p></div>}
          {visiblePosts.map((post) => <PostCard key={post._id} post={post} currentUser={user} onLike={() => void toggleLike(post)} onDelete={() => void deletePost(post)} />)}
        </TabsContent>
        <TabsContent value="following" className="flex flex-col gap-4">
          {!user && <div className="rounded-2xl border border-border/60 bg-white/30 px-5 py-10 text-center dark:bg-white/[0.03]"><p className="font-medium">Sign in to see your posts</p><button onClick={onSignIn} className="mt-2 text-sm text-primary hover:underline">Sign in</button></div>}
          {user && followingLoading && followingPosts.length === 0 && <div className="py-12 text-center text-sm text-muted-foreground">Loading your following feed…</div>}
          {user && !followingLoading && followingPosts.length === 0 && <div className="rounded-2xl border border-border/60 bg-white/30 px-5 py-10 text-center text-sm text-muted-foreground dark:bg-white/[0.03]">No recent posts from people you follow yet.</div>}
          {user && followingPosts.map((post) => <PostCard key={post._id} post={post} currentUser={user} onLike={() => void toggleLike(post)} onDelete={() => void deletePost(post)} />)}
        </TabsContent>
      </Tabs>
    </section>
  )
}
