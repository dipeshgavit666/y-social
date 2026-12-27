import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ChatCircleDotsIcon,
  EnvelopeIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  PaperPlaneTiltIcon,
  UserPlusIcon,
  WifiHighIcon,
  WifiSlashIcon,
} from "@phosphor-icons/react";
import { api, postTime, replyAsPost, type ApiConversation, type ApiDirectMessage, type ApiFollowUser, type ApiNotification, type ApiPost, type ApiProfile, type ApiReply, type ApiSearchUser, type ApiUser } from "@/lib/api";
import { PostCard, ReplyCard } from "@/components/social/post-card";
import { GlassPanel } from "@/components/social/glass-panel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatComposer, ChatComposerField } from "@/components/chat-composer";
import { Bubble, BubbleText } from "@/components/chat-bubble";
import { Message, MessageAvatar, MessageContent, MessageHeader } from "@/components/chat-message";
import { useChatScroll } from "@/components/chat-scroll";
import { cn } from "@/lib/utils";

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
  onSignIn,
  onLike,
}: {
  user: ApiUser | null;
  onSignIn: () => void;
  onLike: (post: ApiPost) => void;
}) {
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [people, setPeople] = useState<ApiSearchUser[]>([]);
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
  useEffect(() => {
    if (query.trim().length < 2) { setPeople([]); return; }
    const timer = window.setTimeout(() => {
      void api.searchUsers(query.trim())
        .then(({ users: result }) => setPeople(result))
        .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not search people."));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);
  async function toggleFollow(person: ApiSearchUser) {
    if (!user) { onSignIn(); return; }
    try {
      const result = await api.follow(person.username, person.isFollowing);
      setPeople(current => current.map(item => item.id === person.id ? { ...item, isFollowing: result.isFollowing } : item));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update follow."); }
  }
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
      {query.trim().length >= 2 && <div className="mb-4"><h3 className="mb-2 text-sm font-semibold">People</h3>{people.length ? <div className="grid gap-2 sm:grid-cols-2">{people.map(person => <div key={person.id} className={`${panelClass} flex items-center gap-3 p-3`}><Link to={`/profile/${person.username}`} className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-sm font-semibold text-white">{person.username.slice(0, 2).toUpperCase()}</Link><div className="min-w-0 flex-1"><Link to={`/profile/${person.username}`} className="block truncate text-sm font-semibold hover:underline">@{person.username}</Link><p className="truncate text-xs text-muted-foreground">{person.bio || 'Y Social member'}</p></div><Button size="sm" variant={person.isFollowing ? 'outline' : 'default'} onClick={() => void toggleFollow(person)}>{person.isFollowing ? 'Following' : 'Follow'}</Button></div>)}</div> : <p className="rounded-xl bg-muted/30 px-3 py-4 text-center text-sm text-muted-foreground">No matching people.</p>}</div>}
      {matches.length ? (
        <div className="flex flex-col gap-3">
          {matches.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onLike={() => onLike(post)}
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
  username: routeUsername,
  user,
  onSignIn,
  onUpdate,
}: {
  username?: string;
  user: ApiUser | null;
  onSignIn: () => void;
  onUpdate: (u: ApiUser) => void;
}) {
  const username = routeUsername ?? user?.username;
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [posts, setPosts] = useState<ApiPost[]>([]);
  const [profileTab, setProfileTab] = useState<"posts" | "replies">("posts");
  const [profileReplies, setProfileReplies] = useState<ApiReply[]>([]);
  const [profileReplyPage, setProfileReplyPage] = useState(0);
  const [profileRepliesMore, setProfileRepliesMore] = useState(false);
  const [profileRepliesLoading, setProfileRepliesLoading] = useState(false);
  const [profileRepliesError, setProfileRepliesError] = useState("");
  const [profilePostError, setProfilePostError] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [listType, setListType] = useState<"followers" | "following" | null>(null);
  const [connectionUsers, setConnectionUsers] = useState<ApiFollowUser[]>([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionsError, setConnectionsError] = useState("");
  const [busy, setBusy] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!avatarFile) { setAvatarPreview(""); return }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);
  useEffect(() => {
    if (!username) return;
    let live = true;
    Promise.all([api.profile(username), api.userPosts(username)])
      .then(([p, result]) => {
        if (live) {
          setProfile(p);
          setBio(p.user.bio ?? "");
          setPosts(result.posts.filter(post => new Date(post.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000).map(post => replyAsPost(post, user?.id)));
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
  }, [username, user?.id]);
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
  async function loadProfileReplies(page: number) {
    setProfileRepliesLoading(true);
    setProfileRepliesError("");
    try {
      const result = await api.userReplies(p.user.username, page);
      const active = result.replies.filter(reply => new Date(reply.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000);
      setProfileReplies(current => {
        if (page === 1) return active;
        const seen = new Set(current.map(reply => reply._id));
        return [...current, ...active.filter(reply => !seen.has(reply._id))];
      });
      setProfileReplyPage(result.pagination.page);
      setProfileRepliesMore(result.pagination.hasMore);
    } catch (err) {
      setProfileRepliesError(err instanceof Error ? err.message : "Could not load replies.");
    } finally { setProfileRepliesLoading(false); }
  }
  async function likeProfilePost(post: ApiPost) {
    if (!user) { onSignIn(); return; }
    try {
      const result = await api.like(post._id);
      setPosts(current => current.map(item => item._id === post._id ? { ...item, likesCount: result.likesCount, isLiked: result.isLiked } : item));
      setProfilePostError("");
    } catch (err) { setProfilePostError(err instanceof Error ? err.message : "Could not update like."); }
  }
  async function follow() {
    if (!user) return onSignIn();
    setFollowBusy(true);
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
    } finally {
      setFollowBusy(false);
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
  async function saveAvatar() {
    if (!avatarFile) return;
    setAvatarBusy(true);
    setAvatarError("");
    try {
      const result = await api.updateProfilePicture(avatarFile);
      onUpdate(result.user);
      setProfile({ ...p, user: { ...p.user, ...result.user } });
      setAvatarFile(null);
    } catch (e) {
      setAvatarError(e instanceof Error ? e.message : "Could not save profile picture.");
    } finally {
      setAvatarBusy(false);
    }
  }
  async function toggleConnectionList(type: "followers" | "following") {
    if (listType === type) { setListType(null); return }
    setListType(type);
    setConnectionsLoading(true);
    setConnectionsError("");
    try {
      const users = type === "followers"
        ? (await api.followers(p.user.username)).followers
        : (await api.following(p.user.username)).following;
      setConnectionUsers(users);
    } catch (e) {
      setConnectionsError(e instanceof Error ? e.message : `Could not load ${type}.`);
      setConnectionUsers([]);
    } finally {
      setConnectionsLoading(false);
    }
  }
  return (
    <section>
      <div className="overflow-hidden rounded-3xl border border-white/40 bg-white/40 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
        <div className="relative h-36 overflow-hidden bg-gradient-to-br from-orange-200 via-rose-200 to-violet-300 dark:from-orange-950 dark:via-rose-950 dark:to-violet-950 sm:h-44">
          <div className="absolute -right-10 -top-24 size-64 rounded-full border border-white/35 bg-white/10" />
          <div className="absolute -bottom-32 left-1/3 size-64 rounded-full border border-white/30 bg-white/10" />
          <span className="absolute bottom-4 left-5 text-xs font-semibold tracking-[0.24em] text-white/80">Y SOCIAL</span>
        </div>
        <div className="px-5 pb-5 sm:px-7">
          <div className="relative z-10 -mt-11 flex items-end justify-between">
            <div className="grid size-24 place-items-center rounded-full border-[5px] border-background bg-gradient-to-br from-orange-400 to-rose-500 text-2xl font-bold text-white shadow-lg sm:size-28">
              {(avatarPreview || p.user.profilePicture) ? <img src={avatarPreview || p.user.profilePicture} alt={`@${p.user.username}`} className="size-full rounded-full object-cover" /> : p.user.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="mb-1 flex gap-2">
              {p.relationship.isOwnProfile ? <Button variant="outline" className="rounded-full" onClick={() => setEditing(!editing)}>{editing ? "Cancel" : "Edit profile"}</Button> : <>
                <Button variant="outline" className="rounded-full" onClick={() => user ? navigate(`/messages?to=${encodeURIComponent(p.user.username)}`) : onSignIn()}>Message</Button>
                <Button disabled={followBusy} variant={p.relationship.isFollowing ? "outline" : "default"} className="min-w-28 rounded-full" onClick={() => void follow()}>
                  <UserPlusIcon className="mr-1 size-4" />{followBusy ? 'Saving…' : p.relationship.isFollowing ? "Following" : "Follow"}
                </Button>
              </>}
            </div>
          </div>
          <div className="mt-3"><p className="font-montserrat text-xl font-bold tracking-tight">@{p.user.username}</p><p className="mt-1 text-xs text-muted-foreground">On Y Social since {new Date(p.user.createdAt ?? Date.now()).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p></div>
        {editing ? (
          <div className="mt-3">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-xl border border-input bg-background/60 px-3 py-2 text-sm hover:bg-muted/60">
                Choose profile photo
                <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (!file) return; if (!["image/jpeg", "image/png"].includes(file.type)) { setAvatarError("Choose a JPEG or non-animated PNG image."); return } if (file.size > 8 * 1024 * 1024) { setAvatarError("Choose an image that is 8 MB or smaller."); return } setAvatarError(""); setAvatarFile(file) }} />
              </label>
              <span className="text-xs text-muted-foreground">JPEG or non-animated PNG, up to 8 MB</span>
              {avatarFile && <Button size="sm" disabled={avatarBusy} onClick={() => void saveAvatar()}>{avatarBusy ? "Uploading…" : "Save photo"}</Button>}
              {avatarFile && <Button size="sm" variant="ghost" disabled={avatarBusy} onClick={() => setAvatarFile(null)}>Cancel</Button>}
            </div>
            {avatarError && <p role="alert" className="mb-2 text-xs text-destructive">{avatarError}</p>}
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
          <p className="mt-3 max-w-lg whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">
            {p.user.bio || "No bio yet."}
          </p>
        )}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
          <div className="rounded-2xl bg-muted/40 px-3 py-3 text-center"><p className="font-montserrat text-lg font-bold tabular-nums">{p.stats.postsCount}</p><p className="mt-0.5 text-xs text-muted-foreground">Posts</p></div>
          {(["followers", "following"] as const).map((type) => <button key={type} type="button" aria-expanded={listType === type} onClick={() => void toggleConnectionList(type)} className="rounded-2xl bg-muted/40 px-3 py-3 text-center hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><p className="font-montserrat text-lg font-bold tabular-nums">{p.stats[type === "followers" ? "followersCount" : "followingCount"]}</p><p className="mt-0.5 text-xs text-muted-foreground">{type === "followers" ? "Followers" : "Following"}</p></button>)}
        </div>
        {listType && <div className="mt-3 rounded-2xl border border-border/60 bg-background/50 p-3"><p className="mb-2 text-sm font-semibold capitalize">{listType}</p>{connectionsLoading ? <p className="py-3 text-center text-sm text-muted-foreground">Loading…</p> : connectionsError ? <p role="alert" className="py-3 text-sm text-destructive">{connectionsError}</p> : connectionUsers.length ? <div className="max-h-64 divide-y divide-border/50 overflow-y-auto">{connectionUsers.map((person) => <Link key={person._id} to={`/profile/${person.username}`} className="flex items-center gap-3 py-2 hover:bg-muted/40"><Avatar size="sm"><AvatarImage src={person.profilePicture} /><AvatarFallback>{person.username.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><span className="text-sm font-medium">@{person.username}</span></Link>)}</div> : <p className="py-3 text-center text-sm text-muted-foreground">No {listType} yet.</p>}</div>}
        </div>
      </div>
      <div className="mb-3 mt-6 flex gap-4 border-b border-border/60" aria-label="Profile activity">
        <button type="button" aria-pressed={profileTab === "posts"} className={cn("px-2 py-3 text-sm", profileTab === "posts" && "border-b-2 border-primary font-semibold")} onClick={() => setProfileTab("posts")}>Posts</button>
        <button type="button" aria-pressed={profileTab === "replies"} className={cn("px-2 py-3 text-sm", profileTab === "replies" && "border-b-2 border-primary font-semibold")} onClick={() => { setProfileTab("replies"); if (!profileReplyPage && !profileRepliesLoading) void loadProfileReplies(1); }}>Replies</button>
      </div>
      {profileTab === "posts" && (posts.length ? (
        <div className="flex flex-col gap-3">
          {profilePostError && <p role="alert" className="text-sm text-destructive">{profilePostError}</p>}
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onLike={() => void likeProfilePost(post)}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="No posts yet"
          body="Posts shared by this account will show up here."
        />
      ))}
      {profileTab === "replies" && <div className="flex flex-col gap-3">
        {profileReplies.map(reply => <div key={reply._id}>
          {reply.parentPost && typeof reply.parentPost === "object" && <p className="mb-2 text-xs text-muted-foreground">Replying to {reply.parentPost.owner?.username ? <Link className="text-primary hover:underline" to={`/profile/${reply.parentPost.owner.username}`}>@{reply.parentPost.owner.username}</Link> : "a post"}{reply.parentPost.content ? `: ${reply.parentPost.content}` : ""}</p>}
          <ReplyCard reply={reply} currentUser={user} onDeleted={() => { setProfileReplies(current => current.filter(item => item._id !== reply._id)); void loadProfileReplies(1); }} />
        </div>)}
        {profileRepliesLoading && <p className="text-sm text-muted-foreground">Loading replies…</p>}
        {profileRepliesError && <p role="alert" className="text-sm text-destructive">{profileRepliesError} <button className="underline" onClick={() => void loadProfileReplies(profileReplyPage || 1)}>Retry</button></p>}
        {!profileRepliesLoading && !profileRepliesError && profileReplyPage > 0 && profileReplies.length === 0 && <Empty title="No replies yet" body="Recent replies from this account will appear here." />}
        {profileRepliesMore && <Button variant="outline" disabled={profileRepliesLoading} onClick={() => void loadProfileReplies(profileReplyPage + 1)}>Load more replies</Button>}
      </div>}
    </section>
  );
}

export function MessagesPage({ user }: { user: ApiUser | null }) {
  const location = useLocation();
  const requestedUsername = new URLSearchParams(location.search).get("to")?.trim().toLowerCase() ?? "";
  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [selected, setSelected] = useState<ApiConversation["user"] | null>(null);
  const [messages, setMessages] = useState<ApiDirectMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const scroll = useChatScroll<HTMLDivElement>({ count: messages.length });
  const selectedRef = useRef(selected);
  const messagesRef = useRef(messages);
  const selectionRequest = useRef(0);
  selectedRef.current = selected;
  messagesRef.current = messages;

  const refreshConversations = useCallback(async () => {
    try {
      const result = await api.conversations();
      setConversations(result.conversations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSelected = useCallback(async (partner: ApiConversation["user"]) => {
    const request = ++selectionRequest.current;
    try {
      const result = await api.conversation(partner.username);
      if (request !== selectionRequest.current) return;
      const now = new Date().toISOString();
      setSelected(result.user);
      setMessages(result.messages.map((message) => String(message.sender._id) === user?.id ? message : { ...message, readAt: message.readAt ?? now }));
      void api.markConversationRead(partner.username).catch(() => undefined);
    } catch (err) {
      if (request === selectionRequest.current) setError(err instanceof Error ? err.message : "Could not load this conversation.");
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const request = ++selectionRequest.current;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const { conversations: result } = await api.conversations();
        if (cancelled) return;
        setConversations(result);
        const target = requestedUsername || result[0]?.user.username;
        if (!target || target === user.username) return;
        const thread = await api.conversation(target);
        if (cancelled || request !== selectionRequest.current) return;
        setSelected(thread.user);
        const now = new Date().toISOString();
        setMessages(thread.messages.map((message) => String(message.sender._id) === user.id ? message : { ...message, readAt: message.readAt ?? now }));
        void api.markConversationRead(thread.user.username).catch(() => undefined);
      } catch (err) {
        if (!cancelled && request === selectionRequest.current) setError(err instanceof Error ? err.message : "Could not load messages.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, requestedUsername]);

  useEffect(() => {
    if (!user) return;
    const socketBase = new URL(import.meta.env.VITE_API_URL || window.location.origin, window.location.href);
    socketBase.protocol = socketBase.protocol === "https:" ? "wss:" : "ws:";
    socketBase.pathname = "/api/v1/messages/ws";
    socketBase.search = "";
    let disposed = false;
    let reconnectTimer: number | undefined;
    let socket: WebSocket;
    const connect = () => {
      socket = new WebSocket(socketBase);
      socket.addEventListener("open", () => setConnected(true));
      socket.addEventListener("close", () => {
        setConnected(false);
        if (!disposed) reconnectTimer = window.setTimeout(connect, 2000);
      });
      socket.addEventListener("error", () => setConnected(false));
      socket.addEventListener("message", (event) => {
      try {
        const payload = JSON.parse(String(event.data)) as { type?: string; message?: ApiDirectMessage; username?: string };
        if (payload.type === "message:new" && payload.message) {
          const incoming = payload.message;
          const partnerName = incoming.sender.username === user.username ? incoming.recipient.username : incoming.sender.username;
          setConversations((current) => {
            const old = current.find((item) => item.user.username === partnerName);
            const partner = incoming.sender.username === user.username ? incoming.recipient : incoming.sender;
            const isActiveThread = selectedRef.current?.username === partnerName;
            const next: ApiConversation = { user: partner, lastMessage: incoming, unreadCount: isActiveThread ? 0 : old?.unreadCount ?? 0, updatedAt: incoming.createdAt };
            return [next, ...current.filter((item) => item.user.username !== partnerName)];
          });
          if (selectedRef.current?.username === partnerName && !messagesRef.current.some((message) => message._id === incoming._id)) {
            setMessages((current) => [...current, incoming]);
            if (incoming.sender.username !== user.username) void api.markConversationRead(partnerName).catch(() => undefined);
          } else if (incoming.sender.username !== user.username) {
            setConversations((current) => current.map((item) => item.user.username === partnerName ? { ...item, unreadCount: item.unreadCount + 1 } : item));
          }
        }
        if (payload.type === "messages:read" && payload.username) {
          setMessages((current) => current.map((message) => message.sender._id === user.id && message.recipient.username === payload.username ? { ...message, readAt: message.readAt ?? new Date().toISOString() } : message));
        }
      } catch {
        // Ignore malformed socket events and keep the persisted thread available.
      }
      });
    };
    connect();
    return () => {
      disposed = true;
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      socket.close();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      void refreshConversations();
      if (selectedRef.current) void api.conversation(selectedRef.current.username).then((result) => {
        if (selectedRef.current?.username !== result.user.username) return;
        setMessages((current) => {
          const byId = new Map(current.map((message) => [message._id, message]));
          return result.messages.map((message) => ({ ...message, readAt: byId.get(message._id)?.readAt ?? message.readAt }));
        });
      }).catch(() => undefined);
    }, 5000);
    return () => window.clearInterval(id);
  }, [refreshConversations, user]);

  if (!user)
    return (
      <Empty title="Your messages" body="Sign in to start a conversation." />
    );
  const signedInUser = user;
  const active = selected;
  async function start() {
    const name = newName.trim().replace(/^@/, "").toLowerCase();
    if (!name || name === signedInUser.username) return;
    const request = ++selectionRequest.current;
    setError("");
    try {
      const result = await api.conversation(name);
      if (request !== selectionRequest.current) return;
      setSelected(result.user);
      setMessages(result.messages);
    } catch (err) {
      if (request === selectionRequest.current) setError(err instanceof Error ? err.message : "Could not start this conversation.");
    }
    setNewName("");
  }
  async function send() {
    if (!draft.trim() || !active || sending) return;
    const content = draft.trim();
    setSending(true);
    setError("");
    try {
      const result = await api.sendMessage(active.username, content);
      setMessages((current) => current.some((message) => message._id === result.message._id) ? current : [...current, result.message]);
      setDraft("");
      void refreshConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }
  return (
    <section>
      <PageTitle
        title="Messages"
        subtitle="Private conversations, delivered live."
      />
      {error && <p role="alert" className="mb-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="grid h-[min(68svh,680px)] min-h-[440px] overflow-hidden rounded-2xl border border-border/60 bg-white/35 dark:bg-white/[0.03] sm:grid-cols-[240px_1fr]">
        <aside className={`${active ? "hidden sm:block" : "block"} min-h-0 border-b border-border/60 p-3 sm:border-b-0 sm:border-r`}>
          <div className="flex gap-2">
            <input
              className={inputClass}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="Find by username"
              aria-label="Start a conversation"
            />
            <Button size="icon" aria-label="Start conversation" onClick={() => void start()}>
              <UserPlusIcon />
            </Button>
          </div>
          <div className="mt-3 flex h-[calc(100%-3.5rem)] flex-col gap-1 overflow-y-auto">
            {loading ? <p className="px-3 py-4 text-sm text-muted-foreground">Loading conversations…</p> : conversations.map((c) => (
              <button
                key={c.user._id}
                onClick={() => void refreshSelected(c.user)}
                className={`flex min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-left ${selected?.username === c.user.username ? "bg-primary/10" : "hover:bg-muted"}`}
              >
                <Avatar size="sm"><AvatarImage src={c.user.profilePicture} /><AvatarFallback>{c.user.username.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">@{c.user.username}</span><span className="block truncate text-xs text-muted-foreground">{c.lastMessage.content}</span></span>
                {c.unreadCount > 0 && <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">{c.unreadCount > 9 ? "9+" : c.unreadCount}</span>}
              </button>
            ))}
            {!loading && conversations.length === 0 && <p className="px-3 py-5 text-center text-sm text-muted-foreground">Start a conversation with a username.</p>}
          </div>
        </aside>
        <div className={`${active ? "flex" : "hidden sm:flex"} min-h-0 min-w-0 flex-col`}>
          {active ? (
            <>
              <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
                <button className="text-sm text-primary sm:hidden" onClick={() => setSelected(null)}>Back</button>
                <Avatar size="sm"><AvatarImage src={active.profilePicture} /><AvatarFallback>{active.username.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">@{active.username}</p><p className="text-xs text-muted-foreground">{connected ? "Online" : "Connecting…"}</p></div>
                {connected ? <WifiHighIcon className="size-4 text-primary" aria-label="Live connection" /> : <WifiSlashIcon className="size-4 text-muted-foreground" aria-label="Reconnecting" />}
              </div>
              <div ref={scroll.ref} onScroll={scroll.onScroll} data-chat-scroll className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
                {messages.length ? (
                  messages.map((message) => {
                    const own = message.sender._id === user.id;
                    return <Message key={message._id} align={own ? "end" : "start"} avatar="top" enter={false}>
                      <MessageAvatar><Avatar size="sm"><AvatarImage src={own ? user.profilePicture : active.profilePicture} /><AvatarFallback>{(own ? user.username : active.username).slice(0, 2).toUpperCase()}</AvatarFallback></Avatar></MessageAvatar>
                      <MessageContent><MessageHeader time={new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} /><Bubble variant={own ? "default" : "muted"}><BubbleText text={message.content} meta={own ? { time: "", status: message.readAt ? "read" : "sent" } : undefined} /></Bubble></MessageContent>
                    </Message>;
                  })
                ) : (
                  <p className="m-auto text-sm text-muted-foreground">
                    {loading ? "Loading conversation…" : "This is the beginning of your conversation."}
                  </p>
                )}
              </div>
              <ChatComposer onSubmit={(event) => { event.preventDefault(); void send(); }}>
                <ChatComposerField><Textarea data-composer-input rows={1} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder="Write a message…" aria-label="Write a message" className="max-h-28 min-h-9 resize-none border-transparent bg-transparent shadow-none focus-visible:ring-0" /></ChatComposerField>
                <Button type="submit" size="icon" disabled={!draft.trim() || sending} aria-label="Send message"><PaperPlaneTiltIcon /></Button>
              </ChatComposer>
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
        Messages are saved to your account. Live delivery reconnects automatically.
      </p>
    </section>
  );
}

export function NotificationsPage({ user, onRead }: { user: ApiUser | null; onRead: () => void }) {
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) { setLoading(false); return; }
    let live = true;
    void api.notifications().then(async result => {
      if (!live) return;
      setNotifications(result.notifications);
      setLoading(false);
      if (result.unreadCount > 0) {
        try {
          await api.markNotificationsRead();
          if (live) {
            setNotifications(current => current.map(item => item.readAt ? item : { ...item, readAt: new Date().toISOString() }));
            onRead();
          }
        } catch (e) { if (live) setError(e instanceof Error ? e.message : "Could not mark notifications as read."); }
      } else onRead();
    }).catch(e => { if (live) { setError(e instanceof Error ? e.message : "Could not load notifications."); setLoading(false); } });
    return () => { live = false; };
  }, [user, onRead]);
  if (!user) return <section><PageTitle title="Notifications" subtitle="Follows, likes, and replies in one place."/><Empty title="Sign in to view notifications" body="Sign in to see what’s happening with your account."/></section>;
  return <section><PageTitle title="Notifications" subtitle="Follows, likes, and replies in one place."/>{error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}{loading ? <div className={panelClass}>Loading notifications…</div> : notifications.length ? <div className="flex flex-col gap-2">{notifications.map(item => { const label = item.type === "follow" ? "started following you" : item.type === "like" ? "liked your post" : "replied to your post"; const Icon = item.type === "follow" ? UserPlusIcon : item.type === "like" ? HeartIcon : ChatCircleDotsIcon; return <article key={item._id} className={`${panelClass} flex gap-3 p-4 ${item.readAt ? "" : "border-primary/30 bg-primary/[0.06]"}`}><div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Icon weight="fill" className="size-5"/></div><div className="min-w-0 flex-1"><p className="text-sm leading-relaxed"><Link to={`/profile/${item.actor.username}`} className="font-semibold hover:underline">@{item.actor.username}</Link> {label}</p>{item.post?.content && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">“{item.post.content}”</p>}<time className="mt-2 block text-xs text-muted-foreground" dateTime={item.createdAt}>{postTime(item.createdAt)} ago</time></div>{!item.readAt && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread"/>}</article>; })}</div> : <Empty title="You’re all caught up" body="New follows, likes, and replies will appear here."/>}</section>;
}
export function SettingsPage({
  user,
  onSignIn,
  onSignOut,
  onAccountDeleted,
}: {
  user: ApiUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onAccountDeleted: () => void;
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function deleteAccount() {
    if (!user || confirmation !== user.username || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api.deleteAccount();
      setConfirmingDelete(false);
      setConfirmation("");
      onAccountDeleted();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete your account.");
    } finally {
      setDeleting(false);
    }
  }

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
      {user && <GlassPanel className="mt-4 rounded-2xl p-5">
        <h3 className="font-semibold">Delete account</h3>
        <p className="mt-1 text-sm text-muted-foreground">Permanently delete your account and posts. Direct messages are not deleted.</p>
        {!confirmingDelete ? (
          <Button variant="destructive" className="mt-4" onClick={() => setConfirmingDelete(true)}>Delete account</Button>
        ) : (
          <div className="mt-4">
            <p className="text-sm">This cannot be undone. Type <strong>{user.username}</strong> to confirm.</p>
            <label className="mt-3 block text-sm font-medium" htmlFor="delete-account-confirmation">Username</label>
            <input id="delete-account-confirmation" className={`${inputClass} mt-1`} autoComplete="off" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={deleting} />
            {deleteError && <p role="alert" className="mt-2 text-sm text-destructive">{deleteError}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="destructive" disabled={deleting || confirmation !== user.username} onClick={() => void deleteAccount()}>{deleting ? "Deleting…" : "Permanently delete account"}</Button>
              <Button variant="outline" disabled={deleting} onClick={() => { setConfirmingDelete(false); setConfirmation(""); setDeleteError(""); }}>Cancel</Button>
            </div>
          </div>
        )}
      </GlassPanel>}
    </section>
  );
}
