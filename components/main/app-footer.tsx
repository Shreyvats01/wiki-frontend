"use client";

import Link from "next/link";
import { BrandMark } from "@/components/chrome/brand-mark";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-white/[0.06] bg-[#020203] px-6 py-12 text-sm text-foreground-muted">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-4 text-xs font-medium tracking-widest text-foreground-subtle uppercase">
          <BrandMark compact className="scale-75 origin-left" />
          <span>© {new Date().getFullYear()} Wiki Inc.</span>
        </div>
        <div className="flex flex-wrap gap-6">
          <Link href="/terms" className="hover:text-white transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-white transition-colors">
            Privacy Policy
          </Link>
          <Link href="/contact" className="hover:text-white transition-colors">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
