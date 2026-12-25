import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import {
  EnvelopeIcon,
  MagnifyingGlassIcon,
  PaperPlaneTiltIcon,
  UserPlusIcon,
} from "@phosphor-icons/react";
import { api, type ApiPost, type ApiProfile, type ApiUser } from "@/lib/api";
import { PostCard } from "@/components/social/post-card";
import { GlassPanel } from "@/components/social/glass-panel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const inputClass =
  "h-10 w-full rounded-xl border border-input bg-background/60 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const panelClass =
  "rounded-2xl border border-white/40 bg-white/35 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]";

function PageTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-4">
      <h2 className="font-montserrat text-xl font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </header>
  );
}
function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className={`${panelClass} py-12 text-center`}>
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

export function ExplorePage({
  user,
  onLike,
}: {
  user: ApiUser | null;
  onLike: (post: ApiPost) => void;
}) {
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    void api
      .feed()
      .then(({ posts: result }) => setPosts(result))
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Could not load explore."),
      );
  }, []);
  const matches = useMemo(
    () =>
      posts.filter((p) =>
        `${p.content} ${p.owner.username}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [posts, query],
  );
  return (
    <section>
      <PageTitle
        title="Explore"
        subtitle="Find conversations and people across Y Social."
      />
      <label className="mb-4 flex items-center gap-2 rounded-xl border border-border/60 bg-white/40 px-3 dark:bg-white/[0.03]">
        <MagnifyingGlassIcon className="size-4 text-muted-foreground" />
        <input
          className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts and usernames"
          aria-label="Search posts and usernames"
        />
        <kbd className="hidden rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
          LIVE
        </kbd>
      </label>
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {matches.length ? (
        <div className="flex flex-col gap-3">
          {matches.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onLike={() => onLike(post)}
              onDelete={() => undefined}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="Nothing found yet"
          body="Try another search or check back as new posts arrive."
        />
      )}
    </section>
  );
}

export function ProfilePage({
  user,
  onSignIn,
  onLike,
  onUpdate,
}: {
  user: ApiUser | null;
  onSignIn: () => void;
  onLike: (post: ApiPost) => void;
  onUpdate: (u: ApiUser) => void;
}) {
  const { username: routeUsername } = useParams();
  const username = routeUsername ?? user?.username;
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!username) return;
    let live = true;
    Promise.all([api.profile(username), api.userPosts(username)])
      .then(([p, result]) => {
        if (live) {
          setProfile(p);
          setBio(p.user.bio ?? "");
          setPosts(result.posts);
        }
      })
      .catch(
        (e) =>
          live &&
          setError(e instanceof Error ? e.message : "Could not load profile."),
      );
    return () => {
      live = false;
    };
  }, [username]);
  if (!username)
    return (
      <Empty
        title="Your profile"
        body="Sign in to view and manage your profile."
      />
    );
  if (error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    );
  if (!profile) return <div className={panelClass}>Loading profile…</div>;
  const p = profile;
  async function follow() {
    if (!user) return onSignIn();
    try {
      const result = await api.follow(
        p.user.username,
        p.relationship.isFollowing,
      );
      setProfile({
        ...p,
        relationship: { ...p.relationship, isFollowing: result.isFollowing },
        stats: {
          ...p.stats,
          followersCount:
            p.stats.followersCount + (result.isFollowing ? 1 : -1),
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update follow.");
    }
  }
  async function save() {
    setBusy(true);
    try {
      const result = await api.updateProfile({ bio });
      onUpdate(result.user);
      setProfile({ ...p, user: result.user });
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <div className={panelClass}>
        <div className="h-24 rounded-xl bg-gradient-to-r from-orange-200 via-rose-200 to-violet-200 dark:from-orange-950 dark:via-rose-950 dark:to-violet-950" />
        <div className="-mt-9 flex items-end justify-between px-2">
          <div className="grid size-16 place-items-center rounded-full border-4 border-background bg-gradient-to-br from-orange-400 to-rose-500 text-xl font-bold text-white">
            {p.user.username.slice(0, 2).toUpperCase()}
          </div>
          {p.relationship.isOwnProfile ? (
            <Button variant="outline" onClick={() => setEditing(!editing)}>
              {editing ? "Cancel" : "Edit profile"}
            </Button>
          ) : (
            <Button
              variant={p.relationship.isFollowing ? "outline" : "default"}
              onClick={() => void follow()}
            >
              <UserPlusIcon className="mr-1 size-4" />
              {p.relationship.isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </div>
        <h2 className="mt-3 font-montserrat text-xl font-semibold">
          @{p.user.username}
        </h2>
        {editing ? (
          <div className="mt-3">
            <Textarea
              maxLength={160}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell people about yourself"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>{bio.length}/160</span>
              <Button size="sm" disabled={busy} onClick={() => void save()}>
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
            {p.user.bio || "No bio yet."}
          </p>
        )}
        <div className="mt-5 flex gap-5 text-sm">
          <span>
            <b>{p.stats.postsCount}</b>{" "}
            <span className="text-muted-foreground">posts</span>
          </span>
          <span>
            <b>{p.stats.followersCount}</b>{" "}
            <span className="text-muted-foreground">followers</span>
          </span>
          <span>
            <b>{p.stats.followingCount}</b>{" "}
            <span className="text-muted-foreground">following</span>
          </span>
        </div>
      </div>
      <h3 className="mb-3 mt-5 font-semibold">Posts</h3>
      {posts.length ? (
        <div className="flex flex-col gap-3">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onLike={() => onLike(post)}
              onDelete={() => undefined}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="No posts yet"
          body="Posts shared by this account will show up here."
        />
      )}
    </section>
  );
}

type Message = { id: string; text: string; from: "me" | "them"; at: number };
type Conversation = { username: string; messages: Message[] };
const MESSAGE_KEY = "ysocial.conversations.v1";
function readConversations(): Conversation[] {
  try {
    const value = JSON.parse(localStorage.getItem(MESSAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
export function MessagesPage({ user }: { user: ApiUser | null }) {
  const [conversations, setConversations] = useState(readConversations);
  const [selected, setSelected] = useState("");
  const [draft, setDraft] = useState("");
  const [newName, setNewName] = useState("");
  useEffect(() => {
    localStorage.setItem(MESSAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);
  if (!user)
    return (
      <Empty title="Your messages" body="Sign in to start a conversation." />
    );
  const signedInUser = user;
  const active = conversations.find((c) => c.username === selected);
  function start() {
    const name = newName.trim().replace(/^@/, "").toLowerCase();
    if (!name || name === signedInUser.username) return;
    setConversations((cs) =>
      cs.some((c) => c.username === name)
        ? cs
        : [...cs, { username: name, messages: [] }],
    );
    setSelected(name);
    setNewName("");
  }
  function send() {
    if (!draft.trim() || !active) return;
    setConversations((cs) =>
      cs.map((c) =>
        c.username === selected
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: crypto.randomUUID(),
                  text: draft.trim(),
                  from: "me",
                  at: Date.now(),
                },
              ],
            }
          : c,
      ),
    );
    setDraft("");
  }
  return (
    <section>
      <PageTitle
        title="Messages"
        subtitle="Private notes saved on this device."
      />
      <div className="grid min-h-[440px] overflow-hidden rounded-2xl border border-border/60 bg-white/35 dark:bg-white/[0.03] sm:grid-cols-[220px_1fr]">
        <aside className="border-b border-border/60 p-3 sm:border-b-0 sm:border-r">
          <div className="flex gap-2">
            <input
              className={inputClass}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="Username"
              aria-label="Start a conversation"
            />
            <Button size="icon" aria-label="Start conversation" onClick={start}>
              <UserPlusIcon />
            </Button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto sm:flex-col">
            {conversations.map((c) => (
              <button
                key={c.username}
                onClick={() => setSelected(c.username)}
                className={`shrink-0 rounded-xl px-3 py-2 text-left text-sm ${selected === c.username ? "bg-primary/10 text-primary" : "hover:bg-muted"}`}
              >
                @{c.username}
              </button>
            ))}
          </div>
        </aside>
        <div className="flex min-h-[380px] flex-col">
          {active ? (
            <>
              <div className="border-b border-border/60 px-4 py-3 font-semibold">
                @{active.username}
              </div>
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
                {active.messages.length ? (
                  active.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"}`}
                    >
                      {m.text}
                    </div>
                  ))
                ) : (
                  <p className="m-auto text-sm text-muted-foreground">
                    This is the beginning of your conversation.
                  </p>
                )}
              </div>
              <div className="flex gap-2 border-t border-border/60 p-3">
                <input
                  className={inputClass}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder="Write a message…"
                  aria-label="Write a message"
                />
                <Button aria-label="Send message" onClick={send}>
                  <PaperPlaneTiltIcon />
                </Button>
              </div>
            </>
          ) : (
            <div className="m-auto px-4 text-center text-sm text-muted-foreground">
              <EnvelopeIcon className="mx-auto mb-2 size-7" />
              Choose a conversation or enter a username to start.
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Conversations are stored only in this browser. Cross device delivery is
        not available yet.
      </p>
    </section>
  );
}

export function BookmarksPage({
  posts,
  user,
  onLike,
}: {
  posts: ApiPost[];
  user: ApiUser | null;
  onLike: (post: ApiPost) => void;
}) {
  return (
    <section>
      <PageTitle title="Bookmarks" subtitle="Posts you saved for later." />
      {!user ? (
        <Empty
          title="Sign in to view bookmarks"
          body="Your saved posts are available when you sign in on this device."
        />
      ) : posts.length ? (
        <div className="flex flex-col gap-3">
          {posts.map((p) => (
            <PostCard
              key={p._id}
              post={p}
              currentUser={user}
              onLike={() => onLike(p)}
              onDelete={() => undefined}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="No bookmarks yet"
          body="Save a post from its options menu and it will appear here."
        />
      )}
    </section>
  );
}
export function NotificationsPage({ user }: { user: ApiUser | null }) {
  return (
    <section>
      <PageTitle
        title="Notifications"
        subtitle="Updates about your activity."
      />
      <Empty
        title={user ? "You’re all caught up" : "Sign in to view notifications"}
        body={
          user
            ? "New activity will appear here when notifications are connected."
            : "Sign in to see updates for your account."
        }
      />
    </section>
  );
}
export function SettingsPage({
  user,
  onSignIn,
  onSignOut,
}: {
  user: ApiUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  return (
    <section>
      <PageTitle
        title="Settings"
        subtitle="Manage your account and preferences."
      />
      <GlassPanel className="rounded-2xl p-5">
        <h3 className="font-semibold">Account</h3>
        {user ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed in as @{user.username}
            </p>
            <Link
              className="mt-4 inline-block text-sm text-primary hover:underline"
              to="/profile"
            >
              Edit your profile
            </Link>
            <div>
              <Button variant="outline" className="mt-4" onClick={onSignOut}>
                Sign out
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to manage your account.
            </p>
            <Button className="mt-4" onClick={onSignIn}>
              Sign in
            </Button>
          </>
        )}
      </GlassPanel>
    </section>
  );
}
