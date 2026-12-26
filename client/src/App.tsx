import "./App.css";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { AppSidebar, MobileBottomNav } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-switcher";
import { Feed } from "@/components/social/feed";
import { RightRail } from "@/components/social/right-rail";
import { SparkleIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, type ApiUser } from "@/lib/api";
import { useLocation } from "react-router";
import { BookmarksPage, ExplorePage, MessagesPage, NotificationsPage, ProfilePage, SettingsPage } from "@/pages/SocialPages";
import type { ApiPost } from "@/lib/api";

function AuthDialog({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: (user: ApiUser) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="w-full max-w-sm rounded-2xl border border-white/40 bg-background p-6 shadow-2xl" onSubmit={async (event) => { event.preventDefault(); setError(""); if (mode === 'register' && password !== confirmPassword) { setError('Passwords do not match.'); return; } setBusy(true); try { const result = mode === 'register' ? await api.register(email, username, password) : await api.login(emailOrUsername, password); onSuccess(result.user); onClose(); } catch (err) { setError(err instanceof Error ? err.message : mode === 'register' ? 'Could not create your account.' : 'Could not sign in.'); } finally { setBusy(false); } }}>
        <h2 className="font-montserrat text-xl font-semibold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{mode === 'login' ? 'Sign in to continue to Y Social.' : 'Join the conversation on Y Social.'}</p>
        {mode === 'login' ? <><label className="mt-5 block text-sm font-medium">Email or username</label>
        <input autoFocus autoComplete="username" value={emailOrUsername} onChange={(event) => setEmailOrUsername(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="you@example.com" required /></> : <>
        <label className="mt-5 block text-sm font-medium">Email</label>
        <input autoFocus type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="you@example.com" required maxLength={254} />
        <label className="mt-4 block text-sm font-medium">Username</label>
        <input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="yourname" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" title="Use 3–24 letters, numbers, or underscores." /></>}
        <label className="mt-4 block text-sm font-medium">Password</label>
        <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="At least 8 characters" required minLength={8} />
        {mode === 'register' && <><label className="mt-4 block text-sm font-medium">Confirm password</label><input type="password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Enter your password again" required minLength={8} /></>}
        {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
        <div className="mt-5 flex items-center justify-between gap-2"><button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="text-sm text-primary hover:underline">{mode === 'login' ? 'Create account' : 'Already have an account? Sign in'}</button><div className="flex gap-2"><button type="button" onClick={onClose} className="h-9 rounded-lg px-3 text-sm hover:bg-muted">Cancel</button><button disabled={busy} className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button></div></div>
      </form>
    </div>
  );
}

function App() {
  const location = useLocation();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => { try { const value = JSON.parse(localStorage.getItem('ysocial.bookmarks.v1') ?? '[]'); return Array.isArray(value) ? value : [] } catch { return [] } });
  const [knownPosts, setKnownPosts] = useState<ApiPost[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const pathParts = location.pathname.split('/').filter(Boolean);
  const page = pathParts[0] ?? 'home';
  const profileUsername = page === 'profile' && pathParts[1] ? decodeURIComponent(pathParts[1]) : undefined;
  const title = ({ home: 'Home', explore: 'Explore', notifications: 'Notifications', messages: 'Messages', bookmarks: 'Bookmarks', profile: 'Profile', settings: 'Settings' } as Record<string, string>)[page] ?? 'Y Social';
  const bookmarkedPosts = useMemo(() => knownPosts.filter(post => bookmarkedIds.includes(post._id)), [knownPosts, bookmarkedIds]);

  useEffect(() => { void api.me().then(({ user: nextUser }) => setUser(nextUser)).catch(() => setUser(null)); }, []);
  useEffect(() => {
    if (!user) { setUnreadNotifications(0); return; }
    let live = true;
    const refresh = () => { void api.notifications().then(result => { if (live) setUnreadNotifications(result.unreadCount); }).catch(() => undefined); };
    refresh();
    const id = window.setInterval(refresh, 30_000);
    return () => { live = false; window.clearInterval(id); };
  }, [user]);
  const clearNotificationBadge = useCallback(() => setUnreadNotifications(0), []);
  useEffect(() => { void api.feed().then(({ posts }) => setKnownPosts(posts)).catch(() => undefined); const sync = () => { try { const value = JSON.parse(localStorage.getItem('ysocial.bookmarks.v1') ?? '[]'); setBookmarkedIds(Array.isArray(value) ? value : []) } catch { setBookmarkedIds([]) } }; window.addEventListener('ysocial:bookmarks', sync); return () => window.removeEventListener('ysocial:bookmarks', sync) }, []);
  useEffect(() => { localStorage.setItem('ysocial.bookmarks.v1', JSON.stringify(bookmarkedIds)); }, [bookmarkedIds]);

  function toggleLike(post: ApiPost) {
    void api.like(post._id).then(result => setKnownPosts(posts => posts.map(item => item._id === post._id ? { ...item, isLiked: result.isLiked, likesCount: result.likesCount } : item))).catch(() => undefined);
  }

  async function signOut() {
    await api.logout().catch(() => undefined);
    setUser(null);
  }

  return (
    <SidebarProvider>
      <AppSidebar user={user} notificationCount={unreadNotifications} onSignIn={() => setAuthOpen(true)} onSignOut={() => void signOut()} />

      <SidebarInset className="bg-transparent">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/30 bg-white/30 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03]">
          <SidebarTrigger className="text-foreground" />
          <h1 className="font-montserrat text-base font-semibold tracking-tight">{title}</h1>
          <div className="ml-auto flex items-center gap-1">
            {user ? <span className="mr-2 hidden text-sm text-muted-foreground sm:inline">@{user.username}</span> : <button onClick={() => setAuthOpen(true)} className="mr-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">Sign in</button>}
            <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:inline-flex">
              <SparkleIcon weight="fill" className="size-3.5" />
              Beta
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl gap-6 px-3 py-4 pb-20 sm:px-6 md:pb-4">
          <div className="mx-auto w-full max-w-xl flex-1 lg:mx-0">
            {page === 'home' && <Feed user={user} onSignIn={() => setAuthOpen(true)} />}
            {page === 'explore' && <ExplorePage user={user} onSignIn={() => setAuthOpen(true)} onLike={toggleLike} />}
            {page === 'profile' && <ProfilePage key={location.pathname} username={profileUsername} user={user} onSignIn={() => setAuthOpen(true)} onLike={toggleLike} onUpdate={setUser} />}
            {page === 'messages' && <MessagesPage user={user} />}
            {page === 'notifications' && <NotificationsPage user={user} onRead={clearNotificationBadge} />}
            {page === 'bookmarks' && <BookmarksPage posts={bookmarkedPosts} user={user} onLike={toggleLike} />}
            {page === 'settings' && <SettingsPage user={user} onSignIn={() => setAuthOpen(true)} onSignOut={() => void signOut()} />}
          </div>
          {page === 'home' && <RightRail user={user} onSignIn={() => setAuthOpen(true)} />}
        </main>
      </SidebarInset>
      <MobileBottomNav user={user} notificationCount={unreadNotifications} />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onSuccess={setUser} />
    </SidebarProvider>
  );
}

export default App;
