import Link from "next/link";
import { Logo } from "./logo";

export function Header() {
  return (
    <header className="h-16 border-b border-border">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="flex h-11 items-center text-[22px] font-bold tracking-[-0.03em] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span>
            Cine<span className="text-accent">dex</span>
          </span>
        </Link>
        <Logo
          size={32}
          squareColor="var(--color-accent)"
          letterColor="var(--color-background)"
        />
      </div>
    </header>
  );
}
