const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export type ApiUser = {
  id: string;
  username: string;
  createdAt?: string;
  email?: string;
  bio?: string;
  profilePicture?: string;
};

export type ApiPost = {
  _id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  owner: {
    _id: string;
    username: string;
    bio?: string;
    profilePicture?: string;
  };
  likesCount: number;
  repliesCount?: number;
  isLiked: boolean;
};

type Pagination = { page: number; limit: number; total: number; totalPages: number; hasMore: boolean };
export type ApiReply = Omit<ApiPost, "likesCount" | "repliesCount" | "isLiked"> & {
  likes?: string[];
  parentPost?: { _id: string; content?: string; owner?: { username: string } } | string | null;
};

export function replyAsPost(reply: ApiReply, userId?: string): ApiPost {
  const likes = reply.likes ?? [];
  return { ...reply, likesCount: likes.length, repliesCount: undefined, isLiked: !!userId && likes.some(id => String(id) === userId) };
}

export type ApiProfile = {
  user: ApiUser;
  stats: {
    followersCount: number;
    followingCount: number;
    postsCount: number;
    repliesCount: number;
  };
  relationship: { isOwnProfile: boolean; isFollowing: boolean };
};

export type ApiFollowUser = { _id: string; username: string; bio?: string; profilePicture?: string };

export type ApiSearchUser = ApiUser & { isFollowing: boolean };
export type ApiNotification = {
  _id: string;
  type: "follow" | "like" | "reply";
  actor: { _id: string; username: string; profilePicture?: string };
  post?: { _id: string; content: string } | null;
  readAt: string | null;
  createdAt: string;
};

export type ApiDirectMessage = {
  _id: string;
  sender: { _id: string; username: string; profilePicture?: string };
  recipient: { _id: string; username: string; profilePicture?: string };
  content: string;
  readAt: string | null;
  createdAt: string;
};

export type ApiConversation = {
  user: { _id: string; username: string; profilePicture?: string };
  lastMessage: ApiDirectMessage;
  unreadCount: number;
  updatedAt: string;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(body?.message ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  me: async () => {
    const result = await request<{ user: ApiUser & { _id?: string } }>(
      "/v1/user/me",
    );
    return {
      user: { ...result.user, id: result.user.id ?? result.user._id ?? "" },
    };
  },
  login: (emailOrUsername: string, password: string) =>
    request<{ user: ApiUser; isNewUser: boolean }>("/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: emailOrUsername, password }),
    }),
  register: (email: string, username: string, password: string) =>
    request<{ user: ApiUser; isNewUser: boolean }>("/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    }),
  logout: () => request<void>("/v1/auth/logout", { method: "POST" }),
  deleteAccount: () => request<void>("/v1/user/me", { method: "DELETE" }),
  feed: () => request<{ posts: ApiPost[] }>("/v1/posts/feed?limit=50"),
  followingFeed: () =>
    request<{ posts: ApiPost[] }>("/v1/posts/feed/following?limit=50"),
  createPost: (content: string, image?: File) => {
    if (image) {
      const body = new FormData();
      body.set("content", content);
      body.set("image", image);
      return request<{ post: ApiPost }>("/v1/posts", { method: "POST", body });
    }
    return request<{ post: ApiPost }>("/v1/posts", { method: "POST", body: JSON.stringify({ content }) });
  },
  like: (postId: string) =>
    request<{ isLiked: boolean; likesCount: number }>(
      `/v1/posts/${postId}/like`,
      {
        method: "POST",
      },
    ),
  deletePost: (postId: string) =>
    request<void>(`/v1/posts/${postId}`, { method: "DELETE" }),
  profile: (username: string) =>
    request<ApiProfile>(`/v1/user/${encodeURIComponent(username)}`),
  userPosts: (username: string) =>
    request<{ posts: ApiReply[] }>(
      `/v1/user/${encodeURIComponent(username)}/posts?limit=50`,
    ),
  userReplies: (username: string, page = 1) =>
    request<{ replies: ApiReply[]; pagination: Pagination }>(`/v1/user/${encodeURIComponent(username)}/replies?page=${page}&limit=50`),
  follow: (username: string, isFollowing: boolean) =>
    request<{ isFollowing: boolean }>(
      `/v1/user/${encodeURIComponent(username)}/follow`,
      { method: isFollowing ? "DELETE" : "POST" },
    ),
  updateProfile: (updates: { username?: string; bio?: string }) =>
    request<{ user: ApiUser }>("/v1/user/me", {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  updateProfilePicture: (image: File) => {
    const body = new FormData();
    body.set("image", image);
    return request<{ user: ApiUser }>("/v1/user/me/profile-picture", { method: "PATCH", body });
  },
  followers: (username: string) => request<{ followers: ApiFollowUser[] }>(`/v1/user/${encodeURIComponent(username)}/followers?limit=50`),
  following: (username: string) => request<{ following: ApiFollowUser[] }>(`/v1/user/${encodeURIComponent(username)}/following?limit=50`),
  replies: (postId: string, page = 1) =>
    request<{ replies: ApiReply[]; pagination: Pagination }>(`/v1/posts/${postId}/replies?page=${page}&limit=50`),
  createReply: (postId: string, content: string) =>
    request<{ reply: ApiReply }>(`/v1/posts/${postId}/replies`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  searchUsers: (query: string) =>
    request<{ users: ApiSearchUser[] }>(`/v1/user/search?q=${encodeURIComponent(query)}`),
  notifications: () =>
    request<{ notifications: ApiNotification[]; unreadCount: number }>("/v1/user/notifications?limit=50"),
  markNotificationsRead: () =>
    request<{ updatedCount: number }>("/v1/user/notifications/read", { method: "PATCH" }),
  conversations: () => request<{ conversations: ApiConversation[] }>("/v1/messages"),
  conversation: (username: string) => request<{ user: ApiConversation["user"]; messages: ApiDirectMessage[] }>(`/v1/messages/${encodeURIComponent(username)}`),
  sendMessage: (username: string, content: string) => request<{ message: ApiDirectMessage }>(`/v1/messages/${encodeURIComponent(username)}`, { method: "POST", body: JSON.stringify({ content }) }),
  markConversationRead: (username: string) => request<{ updatedCount: number }>(`/v1/messages/${encodeURIComponent(username)}/read`, { method: "POST" }),
};

export function postTime(createdAt: string) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000),
  );
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h`;
}
