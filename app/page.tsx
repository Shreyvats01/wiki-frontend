
import LandingPageComponent from "@/components/main/lending-page";
import { LucideIcon } from "lucide-react";

import { cookies } from "next/headers";

export default async function LandingPage() {
  const cookieStore = await cookies();
  const isLogin = !!cookieStore.get("jwt");

  return (
    <>
    <LandingPageComponent isLogin={isLogin} />
    </>
  );
}
