import type { ReactNode } from "react";

type MessageProps = {
  icon?: ReactNode;
  heading: string;
  children?: ReactNode;
};

/** Centered message used in place of a page's content. */
export function Message({ icon, heading, children }: MessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center text-base text-muted">
      {icon}
      <h1 className="max-w-full text-2xl font-bold tracking-[-0.03em] wrap-anywhere text-foreground">
        {heading}
      </h1>
      {children}
    </div>
  );
}
