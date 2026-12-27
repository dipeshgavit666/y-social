import { useEffect, useRef, useState } from "react";
import { ImageIcon, SparkleIcon } from "@phosphor-icons/react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { GlassPanel } from "./glass-panel";
import type { ApiUser } from "@/lib/api";

const MAX = 3000;

export function ComposeBox({
  user,
  onSignIn,
  onPost,
}: {
  user: ApiUser | null;
  onSignIn: () => void;
  onPost: (content: string, image?: File) => Promise<boolean> | boolean;
}) {
  const [value, setValue] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [imageError, setImageError] = useState("");
  const [posting, setPosting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const remaining = MAX - value.length;
  const over = remaining < 0;
  const pct = Math.min((value.length / MAX) * 100, 100);
  const canPost = (value.trim().length > 0 || Boolean(image)) && !over;

  async function submit() {
    if (!canPost || posting || !user) return;
    setPosting(true);
    try {
      if (await onPost(value.trim(), image ?? undefined)) {
        setValue("");
        setImage(null);
      }
    } finally {
      setPosting(false);
    }
  }

  return (
    <GlassPanel className="rounded-2xl px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        <Avatar size="lg" className="ring-2 ring-white/60 dark:ring-white/10">
          {user?.profilePicture && (
            <AvatarImage src={user.profilePicture} alt={`@${user.username}`} />
          )}
          <AvatarFallback
            className={cn(
              "bg-gradient-to-br from-orange-400 to-rose-500 text-sm font-semibold text-white",
            )}
          >
            {user?.username.slice(0, 2).toUpperCase() ?? "?"}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={user ? "What's happening?" : "Sign in to share a post"}
            aria-label="Compose a post"
            disabled={!user || posting}
            className="min-h-16 border-b-transparent pt-1 text-base leading-relaxed placeholder:text-muted-foreground/70 focus-visible:border-b-transparent"
          />

          {preview && (
            <div className="relative mt-3 max-w-sm overflow-hidden rounded-xl border border-border/60">
              <img
                src={preview}
                alt="Selected post image preview"
                className="max-h-72 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImage(null)}
                aria-label="Remove selected image"
                className="absolute right-2 top-2 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white"
              >
                Remove
              </button>
            </div>
          )}
          {imageError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {imageError}
            </p>
          )}

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(event) => {
                  const selected = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!selected) return;
                  if (!["image/jpeg", "image/png"].includes(selected.type)) {
                    setImageError("Choose a JPEG or non-animated PNG image.");
                    return;
                  }
                  if (selected.size > 8 * 1024 * 1024) {
                    setImageError("Choose an image that is 8 MB or smaller.");
                    return;
                  }
                  setImageError("");
                  setImage(selected);
                }}
              />
              <button
                type="button"
                disabled={!user || posting}
                onClick={() => fileInput.current?.click()}
                aria-label="Add an image to your post"
                className="grid size-8 place-items-center rounded-full text-primary hover:bg-primary/10 disabled:opacity-50"
              >
                <ImageIcon className="size-[18px]" />
              </button>
              <span>Disappears in 24 hours</span>
            </div>

            <div className="flex items-center gap-3">
              {value.length > 0 && (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      over
                        ? "text-destructive"
                        : remaining <= 20
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground",
                    )}
                  >
                    {remaining}
                  </span>
                  <svg
                    className="size-5 -rotate-90"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      strokeWidth="2"
                      className="stroke-border"
                    />
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={`${(pct / 100) * 50.27} 50.27`}
                      className={cn(
                        over
                          ? "stroke-destructive"
                          : remaining <= 20
                            ? "stroke-amber-500"
                            : "stroke-primary",
                      )}
                    />
                  </svg>
                </div>
              )}
              <Button
                size="sm"
                disabled={posting || (Boolean(user) && !canPost)}
                onClick={() => {
                  if (!user) onSignIn();
                  else void submit();
                }}
                className="gap-1.5"
              >
                <SparkleIcon weight="fill" className="size-3.5" />
                {posting ? "Posting…" : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
