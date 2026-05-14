import { Button } from "@/components/ui/button";
import { BrandMark } from "../chrome/brand-mark";
import { Skeleton } from "../ui/skeleton";
import Link from "next/link";

export const Navbar = ({isLogin}: {isLogin: boolean}) => {

  return (
    <nav className=" glass-panel flex items-center justify-between rounded-[28px] px-5 py-4 sm:px-7">
      <BrandMark />
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" className="hidden sm:inline-flex">
          <Link href="/app/rooms">Explore rooms</Link>
        </Button>
        {isLogin ? (
          <Button asChild className="">
            <Link href="/app">Open workspace</Link>
          </Button>
        ) : (
          <div className="flex rounded-lg gap-1">
            <Button asChild variant="ghost" className="sm:inline-flex font-semibold">
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button className="font-semibold" asChild>
              <Link href="/auth/sign-up">Start free</Link>
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
};
