export default function GlobalLoading() {
  return (
    <div className="w-full space-y-6 px-4 py-12 sm:px-6 lg:px-10">
      <div className="h-10 w-1/2 animate-pulse rounded-lg bg-muted" />
      <div className="h-48 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

