import {
  HouseIcon,
  CompassIcon,
  BellIcon,
  EnvelopeIcon,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApiUser } from "@/lib/api";
import { useLocation, useNavigate } from "react-router";

const mainLinks = [
  { title: "Home", url: "/", icon: HouseIcon },
  { title: "Explore", url: "/explore", icon: CompassIcon },
  { title: "Notifications", url: "/notifications", icon: BellIcon },
  { title: "Messages", url: "/messages", icon: EnvelopeIcon, badge: "2" },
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
      <SidebarHeader className="md:px-4 md:pt-3 group-data-[collapsible=icon]:px-2">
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
        <SidebarGroup className="md:px-4 md:py-1 group-data-[collapsible=icon]:px-2">
          <SidebarGroupLabel>Menu</SidebarGroupLabel>

          <SidebarMenu className="md:gap-1">
            {mainLinks.map((item) => {
              const Icon = item.icon;
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={<a href={item.title === 'Profile' && user ? `/profile/${user.username}` : item.url} onClick={(event) => { event.preventDefault(); navigate(item.title === 'Profile' && user ? `/profile/${user.username}` : item.url) }} />}
                    tooltip={item.title}
                    isActive={item.url === '/' ? location.pathname === '/' : location.pathname.startsWith(item.url)}
                    className="rounded-full md:h-12 md:gap-4 md:px-3 md:text-base md:[&_svg]:size-6 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1!"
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

        <div className="px-3 md:px-4 group-data-[collapsible=icon]:px-1">
          <Button className="w-full gap-2 md:h-12 md:rounded-full" size="lg" onClick={() => { if (!user) onSignIn(); else navigate('/'); }}>
            <PlusIcon weight="bold" className="size-4" />
            <span className="group-data-[collapsible=icon]:hidden">Post</span>
          </Button>
        </div>
      </SidebarContent>

      <SidebarFooter className="md:px-4 md:pb-3 group-data-[collapsible=icon]:px-2">
        <div className="rounded-xl border border-border/60 bg-background/50 p-3 group-data-[collapsible=icon]:hidden">
          <p className="mb-2 text-xs font-semibold text-foreground">Connect with developer</p>
          <div className="flex gap-3 text-xs text-muted-foreground">
            <a href="https://github.com/dipeshgavit666" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">GitHub</a>
            <a href="https://x.com/0xReigen_dev" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">X</a>
          </div>
        </div>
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
                {user?.profilePicture && <AvatarImage src={user.profilePicture} alt={`@${user.username}`} />}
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

export function MobileBottomNav({ user, notificationCount = 0 }: { user: ApiUser | null; notificationCount?: number }) {
  const location = useLocation();
  const navigate = useNavigate();
  const links = [
    mainLinks[0],
    mainLinks[1],
    { title: "Post", url: "/", icon: PlusIcon },
    mainLinks[2],
    mainLinks[4],
  ];

  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/40 bg-background/90 px-1 pt-1 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] dark:border-white/10 md:hidden">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-around">
        {links.map((item) => {
          const Icon = item.icon;
          const href = item.title === "Profile" && user ? `/profile/${user.username}` : item.url;
          const active = item.title === "Home" ? location.pathname === "/" : location.pathname.startsWith(item.url) && item.title !== "Post";
          return (
            <button
              key={item.title}
              type="button"
              aria-label={item.title}
              aria-current={active ? "page" : undefined}
              onClick={() => navigate(href)}
              className={cn("relative grid size-11 place-items-center rounded-xl transition-colors", active ? "text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground", item.title === "Post" && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground")}
            >
              <Icon weight={item.title === "Post" ? "bold" : active ? "fill" : "regular"} className="size-5" />
              {item.title === "Notifications" && notificationCount > 0 && <span className="absolute right-1 top-1 size-2 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
