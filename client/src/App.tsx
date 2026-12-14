import "./App.css";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-switcher";
import { Feed } from "@/components/social/feed";
import { RightRail } from "@/components/social/right-rail";
import { SparkleIcon } from "@phosphor-icons/react";

function App() {
  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="bg-transparent">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/30 bg-white/30 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03]">
          <SidebarTrigger className="text-foreground" />
          <h1 className="font-montserrat text-base font-semibold tracking-tight">
            Home
          </h1>
          <div className="ml-auto flex items-center gap-1">
            <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:inline-flex">
              <SparkleIcon weight="fill" className="size-3.5" />
              Liquid glass beta
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl gap-6 px-3 py-4 sm:px-6">
          <div className="mx-auto w-full max-w-xl flex-1 lg:mx-0">
            <Feed />
          </div>
          <RightRail />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
