const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export type ApiUser = {
  id: string;
  username: string;
  bio?: string;
  profilePicture?: string;
};

export type ApiPost = {
  _id: string;
  content: string;
  createdAt: string;
  owner: {
    _id: string;
    username: string;
    bio?: string;
    profilePicture?: string;
  };
  likesCount: number;
  repliesCount: number;
  isLiked: boolean;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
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
  login: (username: string, password: string) =>
    request<{ user: ApiUser; isNewUser: boolean }>("/auth/v1/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  feed: () => request<{ posts: ApiPost[] }>("/v1/posts/feed?limit=50"),
  followingFeed: () =>
    request<{ posts: ApiPost[] }>("/v1/posts/feed/following?limit=50"),
  createPost: (content: string) =>
    request<{ post: ApiPost }>("/v1/posts", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  like: (postId: string) =>
    request<{ isLiked: boolean; likesCount: number }>(
      `/v1/posts/${postId}/like`,
      {
        method: "POST",
      },
    ),
  deletePost: (postId: string) =>
    request<void>(`/v1/posts/${postId}`, { method: "DELETE" }),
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
