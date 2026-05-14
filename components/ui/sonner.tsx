"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster(props: React.ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      theme="dark"
      toastOptions={{
        classNames: {
          toast:
            "glass-panel border-white/10 text-foreground shadow-[var(--shadow-panel)]",
          title: "text-sm font-semibold text-foreground",
          description: "text-sm text-foreground/65",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-white/10 text-foreground",
        },
      }}
      {...props}
    />
  );
}
