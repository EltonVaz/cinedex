"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/app/_components/button";
import { WarningIcon } from "@/app/_components/icons";
import { Message } from "@/app/_components/message";
import { SearchLoading } from "./search-loading";

export function SearchError() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (isPending) return <SearchLoading />;

  return (
    <div className="pt-16">
      <Message
        icon={<WarningIcon className="text-accent" />}
        heading="Search isn’t working right now"
      >
        <p>We couldn’t load the movies. Wait a moment, then try again.</p>
        <Button
          type="button"
          onClick={() => startTransition(() => router.refresh())}
        >
          Try again
        </Button>
      </Message>
    </div>
  );
}
