import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AmbientCanvas } from "@/components/chrome/ambient-canvas";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="ambient-shell relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-10 text-center">
      <AmbientCanvas />
      
      <div className="relative z-10 mx-auto max-w-md">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <span className="text-4xl font-black text-white/80">404</span>
          </div>
        </div>
        
        <h1 className="gradient-text mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Page not found
        </h1>
        
        <p className="mt-4 text-base leading-7 text-foreground/60">
          The page you are looking for does not exist or has been moved. Check the URL or navigate back home.
        </p>
        
        <div className="mt-10 flex justify-center gap-4">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
      
      {/* Decorative background elements for depth */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-20">
        <div className="absolute inset-0 rounded-full bg-[#5E6AD2] blur-[120px]" />
      </div>
    </div>
  );
}
