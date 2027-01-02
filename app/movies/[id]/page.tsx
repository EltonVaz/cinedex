import type { Metadata } from "next";
import Link from "next/link";
import { focusRing } from "@/app/_components/focus-ring";
import { Message } from "@/app/_components/message";

export const metadata: Metadata = { title: "Movie details" };

// Temporary, until the details page is built (#21).
export default function MoviePage() {
  return (
    <div className="pt-16">
      <Message heading="Movie details are coming soon">
        <Link href="/" className={`rounded-sm text-accent ${focusRing}`}>
          Back to search
        </Link>
      </Message>
    </div>
  );
}
