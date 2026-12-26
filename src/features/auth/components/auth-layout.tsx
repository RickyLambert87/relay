import Image from "next/image";
import Link from "next/link";
import { ThemeMotionControls } from "@/components/theme-and-motion-provider";

export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="absolute top-4 right-4">
        <ThemeMotionControls />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 self-center font-semibold tracking-tight"
        >
          <Image src="/logos/logo.svg" alt="Relay" width={36} height={36} />
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold">Relay</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              Obsidian Signal Studio
            </span>
          </div>
        </Link>
        {children}
      </div>
    </div>
  );
};
