"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buildTripTimeline } from "@/lib/trip";
import { useTripPlans } from "@/lib/trip-store";
import { formatJaDate, todayJst } from "@/lib/time";
import type { EventSummary, VenueSummary } from "@/lib/types";
import SectionTitle from "@/components/me/SectionTitle";

export default function UpcomingTrips({ events, venues }: { events: EventSummary[]; venues: VenueSummary[] }) {
  const { trips } = useTripPlans();
  const catalog = {
    eventById: new Map(events.map((event) => [event.id, event])),
    venueById: new Map(venues.map((venue) => [venue.id, venue])),
  };
  const today = todayJst();
  const upcoming = trips
    .filter((trip) => trip.endDate >= today)
    .sort((left, right) => left.startDate.localeCompare(right.startDate))
    .slice(0, 3);

  if (!upcoming.length) return null;

  return (
    <section>
      <SectionTitle
        title="即将出发的远征"
        right={<Link href="/trips" prefetch={false} className="-my-2.5 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-zinc-600 hover:text-brand-strong dark:text-zinc-300">全部远征 <ArrowRight size={13} /></Link>}
      />
      <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-card-dark">
        {upcoming.map((trip) => {
          const timeline = buildTripTimeline(trip, catalog);
          const next = timeline.find((item) => item.date >= today) ?? timeline[0];
          return (
            <Link key={trip.id} href={`/trips/${trip.id}`} prefetch={false} className="group flex min-h-20 items-center gap-3 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold group-hover:text-brand-strong">{trip.name}</span>
                <span className="mt-0.5 block text-xs text-zinc-500 tabular-nums">{formatJaDate(trip.startDate)}</span>
                <span className="mt-1 block truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {next ? `${next.title} · ${next.time ?? "时间待确认"}` : "尚未添加行程事项"}
                </span>
              </span>

            </Link>
          );
        })}
      </div>
    </section>
  );
}
