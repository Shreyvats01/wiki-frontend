import { AmbientCanvas } from "@/components/chrome/ambient-canvas";
import { BrandMark } from "@/components/chrome/brand-mark";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ambient-shell relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-6">
      <AmbientCanvas />
      
      <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center mb-8">
          <BrandMark />
        </div>
        
        <section className="glass-panel relative rounded-[2rem] border-white/10 p-8 shadow-[var(--shadow-panel)]">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="mt-2 text-sm text-foreground/60">
              {description}
            </p>
          </div>
          
          <div>{children}</div>
        </section>
      </div>
    </div>
  );
}
