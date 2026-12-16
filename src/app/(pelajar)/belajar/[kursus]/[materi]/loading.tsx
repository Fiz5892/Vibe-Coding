export default function BelajarLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95">
        <div className="flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="size-8 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
            <div className="size-8 animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      </header>

      <div className="flex w-full flex-1 flex-col lg:flex-row">
        <main className="min-w-0 flex-1 space-y-6 px-4 py-8 sm:px-10 lg:px-14 xl:px-20 lg:py-10">
          <div className="space-y-3 border-b border-border pb-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-10 w-3/4 animate-pulse rounded-md bg-muted" />
          <div className="space-y-3 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-40 w-full animate-pulse rounded-xl bg-muted" />
          </div>
        </main>

        <aside className="hidden w-84 shrink-0 border-l border-border bg-sidebar p-5 lg:block xl:w-96">
          <div className="space-y-4">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-2 w-full animate-pulse rounded-full bg-muted" />
            <div className="space-y-2 pt-4">
              <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

