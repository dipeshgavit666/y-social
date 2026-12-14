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
  SealCheckIcon,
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
import { currentUser } from "@/data/mock";

const mainLinks = [
  { title: "Home", url: "/", icon: HouseIcon },
  { title: "Explore", url: "/explore", icon: CompassIcon },
  { title: "Notifications", url: "/notifications", icon: BellIcon, badge: "3" },
  { title: "Messages", url: "/messages", icon: EnvelopeIcon, badge: "2" },
  { title: "Bookmarks", url: "/bookmarks", icon: BookmarkIcon },
  { title: "Profile", url: "/profile", icon: UserIcon },
];

export function AppSidebar() {
  return (
    <Sidebar
      collapsible="icon"
      className="[&_[data-sidebar=sidebar-inner]]:border-r [&_[data-sidebar=sidebar-inner]]:border-white/40 [&_[data-sidebar=sidebar-inner]]:bg-white/30 [&_[data-sidebar=sidebar-inner]]:backdrop-blur-xl dark:[&_[data-sidebar=sidebar-inner]]:border-white/10 dark:[&_[data-sidebar=sidebar-inner]]:bg-white/[0.03]"
    >
      <SidebarHeader>
        <div className="flex items-center gap-2 p-1">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 font-montserrat text-lg font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(244_114_64/0.7)]">
            Y
          </div>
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
                    render={<a href={item.url} />}
                    tooltip={item.title}
                    isActive={item.title === "Home"}
                    className="rounded-xl"
                  >
                    <Icon weight="regular" />
                    <span className="group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground group-data-[collapsible=icon]:hidden">
                        {item.badge}
                      </span>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <div className="px-3 group-data-[collapsible=icon]:px-1">
          <Button className="w-full gap-2" size="lg">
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
            <SidebarMenuButton tooltip="Logout" className="rounded-xl">
              <SignOutIcon />
              <span className="group-data-[collapsible=icon]:hidden">
                Logout
              </span>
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
                    currentUser.tint,
                  )}
                >
                  {currentUser.initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
                <span className="flex items-center gap-1 truncate text-sm font-semibold">
                  {currentUser.name}
                  {currentUser.verified && (
                    <SealCheckIcon
                      weight="fill"
                      className="size-3 shrink-0 text-primary"
                    />
                  )}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  @{currentUser.handle}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
