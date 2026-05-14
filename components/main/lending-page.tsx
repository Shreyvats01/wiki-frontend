"use client";

import Link from "next/link";
import {
  ArrowRight,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Tags,
} from "lucide-react";

import { AmbientCanvas } from "@/components/chrome/ambient-canvas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/main/navbar";
import { BackendModule } from "@/lib/types";

const backendModules: BackendModule[] = [
  {
    icon: ShieldCheck,
    title: "Auth & Privacy",
    copy: "JWT sessions and public/private profile controls.",
    href: "/auth/login",
  },
  {
    icon: Sparkles,
    title: "Daily Canvas",
    copy: "Focused daily workspaces with category-backed tasks.",
    href: "/app/progress",
  },
  {
    icon: MessageSquareText,
    title: "Live Rooms",
    copy: "Membership-gated chat rooms powered by WebSockets.",
    href: "/app/rooms",
  },
  {
    icon: Tags,
    title: "User Taxonomy",
    copy: "Organize progress with personal categories and tags.",
    href: "/app/profile",
  },
];

export default function LandingPageComponent({isLogin}: {isLogin: boolean}) {

  return (
    <div className="ambient-shell relative min-h-screen overflow-hidden">
      <AmbientCanvas />
      
      <div className="relative mx-auto max-w-7xl px-6 py-6">
        <Navbar
          isLogin={isLogin}
        />

        <main className="flex flex-col items-center justify-center text-center pt-24 pb-32 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Badge variant="default" className="mb-6 bg-white/[0.03] border-white/10 text-foreground/70 py-1.5 px-4 font-mono tracking-widest text-xs">
            Wiki API V1.0
          </Badge>
          
          <h1 className="gradient-text max-w-4xl text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl leading-tight">
            Build visible learning <br className="hidden sm:block" /> momentum without the noise.
          </h1>
          
          <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/60 sm:text-xl">
            A premium learning workspace powered by Rust. Manage daily progress, connect in focused chat rooms, and organize your taxonomy.
          </p>
          
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            {isLogin ? (
              <Button asChild size="lg" className="bg-[#5E6AD2] hover:bg-[#6872D9] text-white h-12 px-8 text-base shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_4px_12px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]">
                <Link href="/app">
                  Continue to Workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="bg-[#5E6AD2] hover:bg-[#6872D9] text-white h-12 px-8 text-base shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_4px_12px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]">
                  <Link href="/auth/sign-up">
                    Create your workspace
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-8 text-base bg-white/[0.03] border-white/10 hover:bg-white/5">
                  <Link href="/auth/login">Log in</Link>
                </Button>
              </>
            )}
          </div>
        </main>

        <section className="pb-24 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="eyebrow">Backend Integration</p>
            <h2 className="gradient-text mt-4 text-3xl font-semibold tracking-tight">
              Real routes, real features.
            </h2>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2">
            {backendModules.map((module) => (
              <Link 
                key={module.title}
                href={module.href}
                className="glass-panel glass-panel-hover spotlight-card rounded-[2rem] p-8 group flex items-start gap-5 cursor-pointer block"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] group-hover:bg-[#5E6AD2]/10 group-hover:border-[#5E6AD2]/30 transition-colors">
                  <module.icon className="h-5 w-5 text-[#9BA9FF]" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-foreground group-hover:text-white transition-colors">
                    {module.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                    {module.copy}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
