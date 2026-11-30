export default function Loading() {
  return (
    <div className="flex h-screen flex-col">
      <div className="h-16 border-b border-line bg-white" />
      <div className="flex flex-1 gap-6 p-6">
        <div className="hidden w-[340px] animate-pulse space-y-3 lg:block">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-xl bg-slate-200/70" />)}
        </div>
        <div className="flex-1 animate-pulse rounded-2xl bg-slate-200/60" />
      </div>
    </div>
  );
}
