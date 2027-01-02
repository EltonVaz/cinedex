import Form from "next/form";
import { Button } from "./button";
import { focusRing } from "./focus-ring";

export function SearchBox({ title = "" }: { title?: string }) {
  return (
    // No prefetch: `/search` without a title redirects to the home page.
    <Form
      action="/search"
      prefetch={false}
      role="search"
      className="mx-auto flex w-full max-w-[640px] gap-2"
    >
      <input
        // A new key resets the field when the title in the URL changes.
        key={title}
        type="text"
        name="title"
        defaultValue={title}
        required
        pattern=".*\S.*"
        title="Enter a movie title"
        aria-label="Search by movie title"
        placeholder="Search by movie title"
        className={`h-12 min-w-0 flex-1 rounded-lg border border-muted bg-surface px-4 text-base placeholder:text-muted ${focusRing}`}
      />
      <Button type="submit">Search</Button>
    </Form>
  );
}
