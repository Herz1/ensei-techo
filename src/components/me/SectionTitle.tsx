export default function SectionTitle({
  icon,
  title,
  sub,
  right,
}: {
  icon?: React.ReactNode;
  title: string;
  sub?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-lg leading-tight font-bold">
          {icon && <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-500">{icon}</span>}
          {title}
        </h2>
        {sub && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
