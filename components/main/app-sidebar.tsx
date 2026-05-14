"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/chrome/brand-mark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/progress", label: "Progress", icon: Sparkles },
  { href: "/app/rooms", label: "Rooms", icon: MessageSquareText },
  { href: "/app/profile", label: "Profile", icon: ShieldCheck },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <Sidebar
      collapsible="icon"
      className="border-white/10 bg-[#050506]"
      {...props}
    >
      <SidebarHeader className="h-16 justify-center px-4">
        <BrandMark compact={state === "collapsed"} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/app" && pathname.startsWith(`${item.href}/`));

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "transition-all duration-200",
                        isActive
                          ? "bg-white/[0.08] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.08)]"
                          : "text-foreground/60 hover:bg-white/[0.04] hover:text-white"
                      )}
                    >
                      <Link href={item.href} className="flex items-center gap-3">
                        <item.icon
                          className={cn(
                            "size-4",
                            isActive ? "text-[#9BA9FF]" : "text-foreground/60"
                          )}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        {state === "expanded" && (
          <div className="glass-panel flex flex-col gap-2 rounded-2xl p-4 text-xs text-foreground/60">
            <p>Ready to upgrade?</p>
            <Link
              href="/app/settings/billing"
              className="font-medium text-[#9BA9FF] hover:underline"
            >
              View pro plans
            </Link>
          </div>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
