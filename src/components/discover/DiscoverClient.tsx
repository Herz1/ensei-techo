"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prefectureById } from "@/data/prefectures";
import type { ArtistSummary, EventSummary, VenueSummary } from "@/lib/types";
import { addDays, formatJaDate, todayJst } from "@/lib/time";
import { useEventPlans, useFollows, usePreferences } from "@/lib/store";
import EventCard from "@/components/event/EventCard";
import EventRow from "@/components/event/EventRow";
import SaleAlerts from "@/components/me/SaleAlerts";
import SectionTitle from "@/components/me/SectionTitle";
import FirstRunSetup from "./FirstRunSetup";
import UpcomingTrips from "./UpcomingTrips";
import SocialLeadInbox from "./SocialLeadInbox";

const MAX_CARDS = 10;
const SOON_LIMIT = 8;

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} prefetch={false} className="-my-2.5 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-zinc-600 hover:text-brand-strong dark:text-zinc-300 dark:hover:text-violet-300">
      {children} <ArrowRight size={14} />
    </Link>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-zinc-500 dark:text-zinc-400">{children}</p>;
}

export default function DiscoverClient({
  events,
  artists,
  venues,
}: {
  events: EventSummary[];
  artists: ArtistSummary[];
  venues: VenueSummary[];
}) {
  const today = todayJst();
  const artistById = useMemo(
    () => new Map(artists.map((artist) => [artist.id, artist])),
    [artists],
  );
  const venueById = useMemo(
    () => new Map(venues.map((venue) => [venue.id, venue])),
    [venues],
  );
  const { items: followedIds } = useFollows();
  const { plans } = useEventPlans();
  const { preferences } = usePreferences();

  const followed = useMemo(
    () => followedIds
      .map((id) => artistById.get(id))
      .filter((artist): artist is NonNullable<typeof artist> => Boolean(artist)),
    [artistById, followedIds],
  );
  const upcoming = useMemo(
    () => events
      .filter((event) => event.date >= today)
      .sort((left, right) =>
        left.date.localeCompare(right.date) || left.startTime.localeCompare(right.startTime)),
    [events, today],
  );
  const followedEvents = useMemo(() => {
    const ids = new Set(followedIds);
    return upcoming
      .filter((event) => event.artistIds.some((artistId) => ids.has(artistId)))
      .slice(0, MAX_CARDS);
  }, [upcoming, followedIds]);
  const nearbyEvents = useMemo(() => {
    if (!preferences.homePrefecture) return [];
    return upcoming
      .filter((event) => venueById.get(event.venueId)?.prefecture === preferences.homePrefecture)
      .slice(0, MAX_CARDS);
  }, [upcoming, preferences.homePrefecture, venueById]);
  // 同一巡演常连开数日；近期列表每组艺人只留最近一场，才看得到更多选择。
  const soonEvents = useMemo(() => {
    const seen = new Set<string>();
    const list: EventSummary[] = [];
    for (const event of upcoming) {
      const key = event.artistIds[0] ?? event.id;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(event);
      if (list.length === SOON_LIMIT) break;
    }
    return list;
  }, [upcoming]);
  const weekCount = useMemo(() => {
    const end = addDays(today, 7);
    return upcoming.filter((event) => event.date <= end).length;
  }, [upcoming, today]);

  const artistsOf = (event: EventSummary) => event.artistIds
    .map((id) => artistById.get(id))
    .filter((artist): artist is ArtistSummary => Boolean(artist));
  const nearbyName = preferences.homePrefecture
    ? prefectureById.get(preferences.homePrefecture)?.nameZh
    : null;
  const hasPlans = plans.length > 0;

  const strip = (list: EventSummary[]) => (
    <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide lg:mx-0 lg:scroll-px-0 lg:px-0">
      {list.map((event) => (
        <EventCard key={event.id} event={event} artists={artistsOf(event)} venue={venueById.get(event.venueId)} />
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{hasPlans ? "先完成眼前的动作" : "接下来的现场"}</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {formatJaDate(today)} · 未来 7 天 {weekCount} 场 · 共收录 {upcoming.length} 场即将举行的公演
        </p>
      </header>

      <div className="grid items-start gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-10">
          {preferences.setupStatus === "pending" && (
            <FirstRunSetup key={preferences.updatedAt} artists={artists} />
          )}

          {hasPlans || followed.length > 0 ? (
            <SaleAlerts plans={plans} followed={followed} events={events} compact />
          ) : null}

          {followed.length > 0 && (
            <section>
              <SectionTitle title="关注艺人的近期公演" right={<MoreLink href="/events?followed=1">查看全部</MoreLink>} />
              {followedEvents.length ? strip(followedEvents) : <Hint>关注的 {followed.length} 位艺人暂无已收录的近期公演。</Hint>}
            </section>
          )}

          <section>
            <SectionTitle title="即将开演" right={<MoreLink href="/events">全部公演</MoreLink>} />
            <div className="space-y-2">
              {soonEvents.map((event) => (
                <EventRow key={event.id} event={event} artists={artistsOf(event)} venue={venueById.get(event.venueId)} />
              ))}
            </div>
          </section>

          {nearbyName && (
            <section>
              <SectionTitle title={`${nearbyName}附近的公演`} right={<MoreLink href={`/events?pref=${preferences.homePrefecture}`}>查看全部</MoreLink>} />
              {nearbyEvents.length ? strip(nearbyEvents) : <Hint>该地区暂无近期收录的公演。</Hint>}
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-8">
          <UpcomingTrips events={events} venues={venues} />
          <SocialLeadInbox events={events} artists={artists} venues={venues} />
          <nav aria-label="更多入口" className="divide-y divide-zinc-200 border-y border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
            {[
              { href: "/events?view=calendar", label: "按月历查看公演" },
              { href: "/events?view=map", label: "在地图上找公演" },
              { href: "/rankings", label: "站内收录动态" },
            ].map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} className="flex min-h-12 items-center justify-between font-medium hover:text-brand-strong dark:hover:text-violet-300">
                {item.label} <ArrowRight size={14} className="text-zinc-400" />
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
