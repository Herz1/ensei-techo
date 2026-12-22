const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** 票根式日期：周六靛蓝、周日朱红，扫列表时先看到能不能去。 */
export default function DateStub({ date, note }: { date: string; note?: string | null }) {
  const [, month, day] = date.split("-").map(Number);
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const tone = weekday === 0
    ? "text-red-600 dark:text-red-400"
    : weekday === 6
      ? "text-blue-600 dark:text-blue-400"
      : "text-zinc-500 dark:text-zinc-400";
  return (
    <div className="w-14 shrink-0 border-r border-dashed border-zinc-300 pr-3 text-center sm:w-16 dark:border-zinc-700">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        {month}月<span className={`ml-1 font-semibold ${tone}`}>{WEEKDAYS[weekday]}</span>
      </p>
      <p className="text-2xl leading-tight font-bold tabular-nums">{day}</p>
      {note && <p className="text-xs whitespace-nowrap text-zinc-500 dark:text-zinc-400">{note}</p>}
    </div>
  );
}
