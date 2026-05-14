"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck, ShieldAlert, ArrowLeft } from "lucide-react";

import { useProfile, useUser } from "@/hooks/use-auth";
import { AmbientCanvas } from "@/components/chrome/ambient-canvas";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/chrome/brand-mark";

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;
  
  const { data: profile, isLoading, error } = useProfile(username);
  const { data: currentUser } = useUser();

  if (isLoading) {
    return (
      <div className="ambient-shell relative min-h-screen flex items-center justify-center">
        <AmbientCanvas />
        <Loader2 className="h-8 w-8 animate-spin text-[#5E6AD2]" />
      </div>
    );
  }

  // Handle private profile block (backend returns 400 with 'User profile is private!')
  const isPrivateBlocked = error && error.message.includes("private");

  if (error && !isPrivateBlocked) {
    return (
      <div className="ambient-shell relative min-h-screen flex flex-col items-center justify-center px-6">
        <AmbientCanvas />
        <div className="glass-panel flex flex-col items-center justify-center rounded-[2rem] p-10 text-center max-w-md w-full relative z-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
            <ShieldAlert className="h-8 w-8 text-foreground/40" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">User not found</h2>
          <p className="mt-3 text-base text-foreground/60">
            The profile you're looking for doesn't exist.
          </p>
          <Button asChild variant="outline" className="mt-8 border-white/10 hover:bg-white/5">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient-shell relative min-h-screen">
      <AmbientCanvas />
      
      {/* Minimal Header */}
      <header className="relative z-20 flex items-center justify-between px-6 py-6 max-w-5xl mx-auto">
        <BrandMark compact />
        {currentUser ? (
          <Button asChild variant="ghost" className="text-foreground/70 hover:text-white">
            <Link href="/app">Go to App</Link>
          </Button>
        ) : (
          <Button asChild variant="ghost" className="text-[#9BA9FF] hover:text-white hover:bg-white/5">
            <Link href="/auth/login">Log in</Link>
          </Button>
        )}
      </header>

      <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-10 pb-24 max-w-5xl mx-auto min-h-[70vh]">
        {isPrivateBlocked ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-[2rem] p-10 text-center max-w-md w-full shadow-[var(--shadow-panel)]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
              <ShieldAlert className="h-8 w-8 text-foreground/40" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">Private Profile</h2>
            <p className="mt-3 text-base text-foreground/60 leading-relaxed">
              @{username} has chosen to keep their profile private.
            </p>
          </div>
        ) : profile ? (
          <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 w-full max-w-2xl shadow-[var(--shadow-panel-hover)] relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-[#5E6AD2]/20 blur-[80px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl">
                  <span className="text-4xl font-bold text-foreground">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="absolute -bottom-3 right-0 rounded-full border-4 border-[#050506] bg-[#0a0a0c]">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5E6AD2]/20 text-[#9BA9FF]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                </div>
              </div>
              
              <h1 className="gradient-text mt-8 text-4xl font-semibold tracking-tight">{profile.name}</h1>
              <p className="mt-2 text-lg text-foreground/50 font-mono tracking-tight">@{profile.username}</p>
              
              <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-medium text-foreground/70 uppercase tracking-widest">Public Account</span>
              </div>
            </div>

            <div className="mt-12 pt-10 border-t border-white/10">
              <p className="text-center text-sm text-foreground/50 max-w-sm mx-auto">
                This is a verified public profile on Wiki. Connect with them in chat rooms to collaborate.
              </p>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
