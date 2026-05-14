"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { AmbientCanvas } from "@/components/chrome/ambient-canvas";
import { Button } from "@/components/ui/button";
import { useLogout, useUser } from "@/hooks/use-auth";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/main/app-sidebar";
import { AppFooter } from "@/components/main/app-footer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useUser();
  const logout = useLogout();

  if (isLoading) {
    return (
      <div className="ambient-shell relative min-h-screen overflow-hidden px-6 py-10">
        <AmbientCanvas />
        <div className="mx-auto max-w-7xl">
          <div className="glass-panel h-24 rounded-[2rem]" />
          <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="glass-panel h-[520px] rounded-[2rem]" />
            <div className="glass-panel h-[720px] rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ambient-shell relative min-h-screen overflow-hidden px-6 py-10">
        <AmbientCanvas />
        <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center text-center">
          <p className="eyebrow">Session Required</p>
          <h1 className="gradient-text mt-4 text-4xl font-semibold tracking-tight">
            Sign in to enter your workspace.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-foreground/62">
            These screens are wired to protected backend routes, so they only
            become interactive once your JWT session is active.
          </p>
          <div className="mt-8 flex gap-3">
            <Button asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/">Back to landing</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="ambient-shell relative flex min-h-screen w-full overflow-hidden">
        <AmbientCanvas />
        <AppSidebar />
        <SidebarInset className="bg-transparent flex flex-1 flex-col overflow-hidden">
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#050506]/80 px-4 sm:px-6 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <div className="mx-2 h-4 w-px bg-white/[0.08]" />
              <h1 className="text-sm font-semibold tracking-tight text-foreground">
                Workspace
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden text-right sm:block">
                <div className="text-sm font-semibold text-foreground">
                  {user.name}
                </div>
                <div className="text-xs text-foreground/46">
                  @{user.username}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
                aria-label="Log out"
              >
                <LogOut className="size-4 text-foreground/70" />
              </Button>
            </div>
          </header>
          <div className="flex flex-1 flex-col overflow-y-auto">
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              <div className="mx-auto max-w-5xl space-y-6">
                {children}
              </div>
            </main>
            <AppFooter />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
