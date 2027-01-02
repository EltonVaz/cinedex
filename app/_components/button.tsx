import type { ComponentProps } from "react";
import { focusRing } from "./focus-ring";

export function Button(props: Omit<ComponentProps<"button">, "className">) {
  return (
    <button
      {...props}
      className={`h-12 shrink-0 cursor-pointer rounded-lg bg-accent px-[22px] text-base font-bold text-background ${focusRing}`}
    />
  );
}
