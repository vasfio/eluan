import { Button } from "@eluan/core";
import { PageHeader } from "../app/shared";

export function NotFoundScreen() {
  return (
    <PageHeader
      title="Page not found"
      description="There is nothing at this address. It may have moved, or the link may be wrong."
      actions={
        <Button asChild variant="outline">
          <a href="/">Go to overview</a>
        </Button>
      }
    />
  );
}
