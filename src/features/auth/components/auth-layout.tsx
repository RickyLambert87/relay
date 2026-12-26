import Image from "next/image";
import Link from "next/link";

export const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="nocturne-grid flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-[410px] flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-3 self-center font-semibold tracking-tight"
        >
          <Image src="/logos/logo.svg" alt="Relay" width={40} height={40} />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg font-extrabold tracking-[0.12em] text-primary uppercase">
              RELAY
            </span>
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Nocturne Console
            </span>
          </div>
        </Link>
        {children}
      </div>
    </div>
  );
};
