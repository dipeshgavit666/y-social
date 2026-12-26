import {
  HouseIcon,
  CompassIcon,
  BellIcon,
  EnvelopeIcon,
  BookmarkIcon,
  UserIcon,
  GearIcon,
  SignOutIcon,
  PlusIcon,
} from "@phosphor-icons/react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApiUser } from "@/lib/api";
import { useLocation, useNavigate } from "react-router";

const mainLinks = [
  { title: "Home", url: "/", icon: HouseIcon },
  { title: "Explore", url: "/explore", icon: CompassIcon },
  { title: "Notifications", url: "/notifications", icon: BellIcon },
  { title: "Messages", url: "/messages", icon: EnvelopeIcon, badge: "2" },
  { title: "Bookmarks", url: "/bookmarks", icon: BookmarkIcon },
  { title: "Profile", url: "/profile", icon: UserIcon },
];

export function AppSidebar({ user, notificationCount = 0, onSignIn, onSignOut }: { user: ApiUser | null; notificationCount?: number; onSignIn: () => void; onSignOut: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <Sidebar
      collapsible="icon"
      className="[&_[data-sidebar=sidebar-inner]]:border-r [&_[data-sidebar=sidebar-inner]]:border-white/40 [&_[data-sidebar=sidebar-inner]]:bg-white/30 [&_[data-sidebar=sidebar-inner]]:backdrop-blur-xl dark:[&_[data-sidebar=sidebar-inner]]:border-white/10 dark:[&_[data-sidebar=sidebar-inner]]:bg-white/[0.03]"
    >
      <SidebarHeader>
        <div className="flex items-center gap-2 p-1">
          <img
            src="/assets/logo.svg"
            alt="Y Social"
            className="size-9 shrink-0 object-contain"
          />

          <span className="font-montserrat text-lg font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            Social
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>

          <SidebarMenu>
            {mainLinks.map((item) => {
              const Icon = item.icon;
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={<a href={item.title === 'Profile' && user ? `/profile/${user.username}` : item.url} onClick={(event) => { event.preventDefault(); navigate(item.title === 'Profile' && user ? `/profile/${user.username}` : item.url) }} />}
                    tooltip={item.title}
                    isActive={item.url === '/' ? location.pathname === '/' : location.pathname.startsWith(item.url)}
                    className="rounded-xl"
                  >
                    <Icon weight="regular" />
                    <span className="group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                    {item.title === "Notifications" && notificationCount > 0 && (
                      <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground group-data-[collapsible=icon]:hidden">
                        {notificationCount > 99 ? "99+" : notificationCount}
                      </span>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <div className="px-3 group-data-[collapsible=icon]:px-1">
          <Button className="w-full gap-2" size="lg" onClick={() => { if (!user) onSignIn(); else navigate('/'); }}>
            <PlusIcon weight="bold" className="size-4" />
            <span className="group-data-[collapsible=icon]:hidden">Post</span>
          </Button>
        </div>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<a href="/settings" />}
              tooltip="Settings"
              className="rounded-xl"
            >
              <GearIcon />
              <span className="group-data-[collapsible=icon]:hidden">
                Settings
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={user ? "Sign out" : "Sign in"} onClick={user ? onSignOut : onSignIn} className="rounded-xl">
              {user ? <SignOutIcon /> : <UserIcon />}
              <span className="group-data-[collapsible=icon]:hidden">{user ? "Sign out" : "Sign in"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="rounded-xl">
              <Avatar className="ring-2 ring-white/60 dark:ring-white/10">
                <AvatarFallback
                  className={cn(
                    "bg-gradient-to-br text-xs font-semibold text-white",
                    "from-orange-400 to-rose-500",
                  )}
                >
                  {user?.username.slice(0, 2).toUpperCase() ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
                <span className="flex items-center gap-1 truncate text-sm font-semibold">
                  {user?.username ?? "Guest"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user ? `@${user.username}` : "Join the conversation"}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
