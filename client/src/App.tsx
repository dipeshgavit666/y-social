import "./App.css";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { AppSidebar } from "@/components/app-sidebar";

// import { ThemeToggle } from "@/components/theme-switcher";

function App() {
  return (
    <>
      <SidebarProvider>
        <AppSidebar />

        <SidebarInset>
          <header className="flex h-14 items-center border-b px-4">
            <SidebarTrigger />
            <h1 className="ml-4 font-semibold">Dashboard</h1>
          </header>

          <main className="p-6">
            <h2 className="text-2xl font-bold">Welcome to Y Social</h2>

            <p className="mt-2 text-muted-foreground">
              Your dashboard content goes here.
            </p>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}

// <div>
//   <ThemeToggle />
//   <h1>Y Social</h1>
// </div>

export default App;
