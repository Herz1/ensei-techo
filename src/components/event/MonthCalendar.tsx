"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ArtistSummary, EventSummary, VenueSummary } from "@/lib/types";
import { formatJaDate } from "@/lib/time";
import EventRow from "./EventRow";

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

function shiftMonth(month: string, offset: number): string {
  const [year, value] = month.split("-").map(Number);
  return new Date(Date.UTC(year, value - 1 + offset, 1)).toISOString().slice(0, 7);
}

/** 周一起始的月历格；补齐前后空位，保证每行 7 格。 */
function monthCells(month: string): (string | null)[] {
  const [year, value] = month.split("-").map(Number);
  const lead = (new Date(Date.UTC(year, value - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, value, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function MonthCalendar({
  events,
  artistById,
  venueById,
  today,
}: {
  events: EventSummary[];
  artistById: ReadonlyMap<string, ArtistSummary>;
  venueById: ReadonlyMap<string, VenueSummary>;
  today: string;
}) {
  const byDate = useMemo(() => {
    const groups = new Map<string, EventSummary[]>();
    for (const event of events) {
      const group = groups.get(event.date);
      if (group) group.push(event);
      else groups.set(event.date, [event]);
    }
    for (const group of groups.values()) {
      group.sort((left, right) => left.startTime.localeCompare(right.startTime));
    }
    return groups;
  }, [events]);
  const months = useMemo(
    () => [...new Set([...byDate.keys()].map((date) => date.slice(0, 7)))].sort(),
    [byDate],
  );
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  if (!months.length) return null;
  // 筛选变化后，选中的月份或日期可能已没有演出，此时退回到有结果的位置。
  const first = months[0];
  const last = months[months.length - 1];
  const month = pickedMonth && pickedMonth >= first && pickedMonth <= last ? pickedMonth : first;
  const datesInMonth = [...byDate.keys()].filter((date) => date.startsWith(month)).sort();
  const selected = pickedDate && datesInMonth.includes(pickedDate)
    ? pickedDate
    : datesInMonth.find((date) => date >= today) ?? datesInMonth[0];
  const selectedEvents = selected ? byDate.get(selected) ?? [] : [];
  const monthTotal = datesInMonth.reduce((sum, date) => sum + (byDate.get(date)?.length ?? 0), 0);
  const [year, monthNumber] = month.split("-").map(Number);
  const nameOf = (event: EventSummary) =>
    artistById.get(event.artistIds[0])?.nameJa ?? event.titleJa;
  const navClass = "flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-300 dark:hover:bg-zinc-800";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <section aria-label="公演月历" className="min-w-0 rounded-xl border border-zinc-200 bg-white p-2 sm:p-4 dark:border-zinc-800 dark:bg-card-dark">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" aria-label="上个月" disabled={month <= first} onClick={() => { setPickedMonth(shiftMonth(month, -1)); setPickedDate(null); }} className={navClass}><ChevronLeft size={18} /></button>
          <h2 aria-live="polite" className="text-base font-bold tabular-nums">
            {year}年{monthNumber}月 <span className="ml-1 text-xs font-normal text-zinc-500">{monthTotal} 场</span>
          </h2>
          <button type="button" aria-label="下个月" disabled={month >= last} onClick={() => { setPickedMonth(shiftMonth(month, 1)); setPickedDate(null); }} className={navClass}><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 text-center text-xs font-semibold text-zinc-500" aria-hidden="true">
          {WEEKDAYS.map((label, index) => (
            <span key={label} className={`py-1 ${index === 5 ? "text-blue-600 dark:text-blue-400" : index === 6 ? "text-red-600 dark:text-red-400" : ""}`}>{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {monthCells(month).map((date, index) => {
            if (!date) return <span key={`blank-${index}`} />;
            const dayEvents = byDate.get(date) ?? [];
            const names = [...new Set(dayEvents.map(nameOf))];
            const active = date === selected;
            return (
              <button
                key={date}
                type="button"
                disabled={!dayEvents.length}
                aria-pressed={active}
                aria-label={`${formatJaDate(date)}，${dayEvents.length} 场`}
                onClick={() => setPickedDate(date)}
                className={`flex min-h-14 min-w-0 flex-col rounded-lg border p-1 text-left align-top transition-colors sm:min-h-24 sm:p-1.5 ${
                  active
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-500/15"
                    : dayEvents.length
                      ? "border-zinc-200 hover:border-violet-400 dark:border-zinc-700"
                      : "border-transparent text-zinc-400 dark:text-zinc-600"
                }`}
              >
                <span className="flex w-full items-center justify-between gap-1">
                  <span className={`text-xs font-bold tabular-nums ${date === today ? "rounded bg-zinc-900 px-1 text-white dark:bg-white dark:text-zinc-900" : ""}`}>{Number(date.slice(8))}</span>
                  {dayEvents.length > 0 && <span className="hidden text-xs text-zinc-500 tabular-nums sm:inline">{dayEvents.length}</span>}
                </span>
                {dayEvents.length > 0 && (
                  <>
                    <span className="mt-auto self-center rounded-full bg-violet-100 px-1.5 text-xs font-bold text-violet-700 tabular-nums sm:hidden dark:bg-violet-500/25 dark:text-violet-200">{dayEvents.length}</span>
                    <span className="mt-1 hidden w-full space-y-0.5 sm:block">
                      {names.slice(0, 3).map((name) => <span key={name} className="block truncate text-xs text-zinc-700 dark:text-zinc-300">{name}</span>)}
                      {names.length > 3 && <span className="block text-xs text-zinc-500">还有 {names.length - 3} 组</span>}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="当日公演" className="min-w-0">
        {selected && (
          <h2 className="mb-2 text-sm font-bold">
            {formatJaDate(selected)} <span className="ml-1 text-xs font-normal text-zinc-500">{selectedEvents.length} 场</span>
          </h2>
        )}
        <div className="space-y-2">
          {selectedEvents.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              showDate={false}
              artists={event.artistIds.map((id) => artistById.get(id)).filter((artist): artist is ArtistSummary => Boolean(artist))}
              venue={venueById.get(event.venueId)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
