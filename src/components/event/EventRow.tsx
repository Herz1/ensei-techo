import Link from "next/link";
import { MapPin, Radio } from "lucide-react";
import type { ArtistSummary, EventSummary, VenueSummary } from "@/lib/types";
import { prefectureById } from "@/data/prefectures";
import { relativeDayLabel } from "@/lib/time";
import PreferencePrice from "@/components/ui/PreferencePrice";
import DateStub from "./DateStub";
import StatusBadge from "./StatusBadge";
import WantButton from "./WantButton";
import { hasNotableStatus, minPrice, TYPE_LABEL } from "./status";

/** 列表行；已按日期分组时 showDate=false，左侧改为开演时刻。 */
export default function EventRow({
  event,
  artists,
  venue,
  showDate = true,
}: {
  event: EventSummary;
  artists: ArtistSummary[];
  venue?: VenueSummary;
  showDate?: boolean;
}) {
  const pref = venue ? prefectureById.get(venue.prefecture) : undefined;
  const price = minPrice(event);
  const ended = event.status === "ended";
  const artistNames = artists.map((artist) => artist.nameJa);
  const artistText = artistNames.length > 3
    ? `${artistNames.slice(0, 3).join(" / ")} 等 ${artistNames.length} 组`
    : artistNames.join(" / ");
  const showBadges = hasNotableStatus(event) || event.type !== "oneman" || Boolean(event.streaming);

  return (
    <article
      className={`group flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-3 transition-colors hover:border-violet-400 sm:gap-4 sm:px-4 dark:border-zinc-800 dark:bg-card-dark dark:hover:border-violet-600 ${ended ? "opacity-70" : ""}`}
    >
      <Link
        href={`/events/${event.id}`}
        prefetch={false}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg sm:gap-4"
      >
        {showDate ? (
          <DateStub date={event.date} note={relativeDayLabel(event.date)} />
        ) : (
          <div className="w-14 shrink-0 border-r border-dashed border-zinc-300 pr-3 text-center sm:w-16 dark:border-zinc-700">
            <p className="text-base font-bold tabular-nums">{event.startTime}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">開演</p>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {showBadges && (
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              {hasNotableStatus(event) && <StatusBadge event={event} />}
              {event.type !== "oneman" && (
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {TYPE_LABEL[event.type]}
                </span>
              )}
              {event.streaming && (
                <span className="flex items-center gap-0.5 rounded bg-sky-100 px-1.5 py-0.5 text-xs text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                  <Radio size={12} /> 配信
                </span>
              )}
            </div>
          )}
          <p className="line-clamp-2 text-sm leading-snug font-semibold group-hover:text-brand-strong sm:text-[15px] dark:group-hover:text-violet-300">
            {event.titleJa}
          </p>
          {artistText && artistText !== event.titleJa && (
            <p className="mt-1 truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">{artistText}</p>
          )}
          <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{venue?.nameJa ?? "场馆待确认"}</span>
            {pref && <span className="shrink-0">· {pref.nameZh}</span>}
            {showDate && <span className="hidden shrink-0 sm:inline">· {event.startTime} 開演</span>}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 tabular-nums sm:hidden dark:text-zinc-400">
            {showDate && `${event.startTime} 開演`}
            {showDate && price !== null && " · "}
            {price !== null && `¥${price.toLocaleString()} 起`}
          </p>
        </div>

        <div className="hidden w-24 shrink-0 text-right sm:block">
          {price !== null ? (
            <PreferencePrice
              amountJpy={price}
              suffix="〜"
              className="text-sm font-bold tabular-nums"
              referenceClassName="mt-0.5 text-xs font-normal text-zinc-500 dark:text-zinc-400"
            />
          ) : <p className="text-xs text-zinc-400 dark:text-zinc-500">票价未公布</p>}
        </div>
      </Link>

      <WantButton eventId={event.id} />
    </article>
  );
}
