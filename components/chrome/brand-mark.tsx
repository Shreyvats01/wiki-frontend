import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3 cursor-pointer", className)}>
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.08] shadow-[0_10px_28px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="absolute inset-1 rounded-[0.9rem] bg-gradient-to-br from-[#8EA2FF] via-[#5E6AD2] to-[#343D8B]" />
        <span className="relative text-sm font-black tracking-[0.2em] text-white">
          W
        </span>
      </div>
      {!compact ? (
          <div className="text-xl font-bold tracking-tight text-foreground hover:text-[#dddddd]">
            Wiki
          </div>
      ) : null}
    </div>
  );
}
