"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Sparkles, MessageSquareText, Tags, Loader2, Folder, ArrowRight } from "lucide-react";
import { useUser } from "@/hooks/use-auth";
import { useCheckProgressExists } from "@/hooks/use-progress";
import { useRooms } from "@/hooks/use-rooms";
import { useCategories } from "@/hooks/use-categories";
import { useTags } from "@/hooks/use-tags";
import { Button } from "@/components/ui/button";

function ApiStateView({
  isLoading,
  dataLength,
  label,
  href,
  icon: Icon,
}: {
  isLoading: boolean;
  dataLength: number | undefined;
  label: string;
  href: string;
  icon: React.ElementType;
}) {
  return (
    <div className="glass-panel glass-panel-hover flex flex-col items-start rounded-2xl p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Icon className="h-5 w-5 text-[#9BA9FF]" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">{label}</h3>
      <p className="mt-1 text-sm text-foreground/60">
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-foreground/40" />
        ) : (
          `${dataLength || 0} ${label.toLowerCase()}`
        )}
      </p>
      <Button asChild variant="ghost" size="sm" className="mt-4 -ml-3 text-[#9BA9FF] hover:bg-white/5">
        <Link href={href}>View {label.toLowerCase()}</Link>
      </Button>
    </div>
  );
}

export default function AppOverview() {
  const { data: user } = useUser();
  const today = format(new Date(), "yyyy-MM-dd");
  const { data: progressInfo, isLoading: progressLoading } = useCheckProgressExists(today);
  
  const { data: rooms, isLoading: roomsLoading } = useRooms();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: tags, isLoading: tagsLoading } = useTags();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="glass-panel rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <p className="eyebrow">Workspace Overview</p>
        <h1 className="gradient-text mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Welcome back, {user?.name?.split(" ")[0] || "there"}.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-foreground/60">
          This is your private dashboard. From here you can manage your daily progress, connect with others in rooms, and organize your taxonomies.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="glass-panel flex flex-col justify-between rounded-3xl p-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5E6AD2]/20 text-[#9BA9FF]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Today's Canvas</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-foreground/60">
              Your daily workspace for {format(new Date(), "MMMM do, yyyy")}. Keep track of tasks and category-based progress.
            </p>
          </div>
          <div className="mt-8">
            {progressLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-foreground/40" />
            ) : progressInfo?.is_exits ? (
              <Button asChild className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <Link href="/app/progress">
                  Open today's canvas
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild className="w-full sm:w-auto bg-[#5E6AD2] hover:bg-[#6872D9] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_4px_12px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]">
                <Link href="/app/progress">
                  Create today's canvas
                  <Sparkles className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <ApiStateView
            isLoading={roomsLoading}
            dataLength={rooms?.length}
            label="Rooms"
            href="/app/rooms"
            icon={MessageSquareText}
          />
          <ApiStateView
            isLoading={categoriesLoading}
            dataLength={categories?.length}
            label="Categories"
            href="/app/profile"
            icon={Folder}
          />
          <div className="sm:col-span-2">
            <ApiStateView
              isLoading={tagsLoading}
              dataLength={tags?.length}
              label="Tags"
              href="/app/profile"
              icon={Tags}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
