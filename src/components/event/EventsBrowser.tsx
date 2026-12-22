"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Check,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  ArtistSummary,
  EventSummary,
  EventType,
  RegionId,
  VenueSummary,
  VenueTier,
} from "@/lib/types";
import { prefectures, regionNames } from "@/data/prefectures";
import { addDays, formatJaDate, relativeDayLabel, todayJst } from "@/lib/time";
import { useFollows } from "@/lib/store";
import MapClient from "@/components/map/MapClient";
import EventRow from "./EventRow";
import MonthCalendar from "./MonthCalendar";
import { minPrice, TIER_LABEL } from "./status";
import { actionableTicketOffersOf, ticketOffersOf } from "@/lib/ticket-offer";

type View = "list" | "calendar" | "map";
type StatusFilter = "all" | "selling" | "sold_out" | "announced" | "ended";
type SaleFilter = "all" | "open" | "upcoming";
type SortKey = "date" | "deadline" | "price";

const VIEW_TABS: { key: View; label: string; icon: React.ReactNode }[] = [
  { key: "list", label: "列表", icon: <List size={14} /> },
  { key: "calendar", label: "日历", icon: <CalendarDays size={14} /> },
  { key: "map", label: "地图", icon: <MapIcon size={14} /> },
];

const PAGE_SIZE = 100;

const FIELD =
  "h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 outline-none focus:border-violet-400 dark:border-zinc-700 dark:bg-card-dark dark:text-zinc-200";

function matchQuery(
  event: EventSummary,
  query: string,
  artistById: ReadonlyMap<string, ArtistSummary>,
  venueById: ReadonlyMap<string, VenueSummary>,
): boolean {
  const needle = query.toLowerCase();
  if (
    event.titleJa.toLowerCase().includes(needle) ||
    event.titleZh.toLowerCase().includes(needle) ||
    event.tourName?.toLowerCase().includes(needle)
  ) return true;
  const venue = venueById.get(event.venueId);
  if (
    venue &&
    (venue.nameJa.toLowerCase().includes(needle) ||
      venue.nameZh?.toLowerCase().includes(needle) ||
      venue.city?.toLowerCase().includes(needle))
  ) return true;
  return event.artistIds.some((id) => {
    const artist = artistById.get(id);
    if (!artist) return false;
    return [artist.nameJa, artist.nameZh, artist.romaji, artist.kana, ...artist.aliases]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle));
  });
}

function actionDate(event: EventSummary): string | null {
  const offers = actionableTicketOffersOf(event);
  const open = offers
    .filter((offer) => offer.saleStatus === "open" && offer.endAt)
    .sort((left, right) => String(left.endAt).localeCompare(String(right.endAt)))[0];
  if (open?.endAt) return open.endAt.slice(0, 10);
  const upcoming = offers
    .filter((offer) => offer.saleStatus === "not_started" && offer.startAt)
    .sort((left, right) => String(left.startAt).localeCompare(String(right.startAt)))[0];
  return upcoming?.startAt?.slice(0, 10) ?? null;
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export default function EventsBrowser({
  events,
  artists,
  venues,
}: {
  events: EventSummary[];
  artists: ArtistSummary[];
  venues: VenueSummary[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const today = todayJst();
  const { items: followedIds } = useFollows();
  const followedSet = useMemo(() => new Set(followedIds), [followedIds]);
  const artistById = useMemo(
    () => new Map(artists.map((artist) => [artist.id, artist])),
    [artists],
  );
  const venueById = useMemo(
    () => new Map(venues.map((venue) => [venue.id, venue])),
    [venues],
  );

  const legacyDate = searchParams.get("date");
  const view = (["list", "calendar", "map"].includes(searchParams.get("view") ?? "")
    ? searchParams.get("view")
    : "list") as View;
  const start = searchParams.get("start") ?? (
    legacyDate === "today" || legacyDate === "week" || legacyDate === "month"
      ? today
      : ""
  );
  const end = searchParams.get("end") ?? (
    legacyDate === "today"
      ? today
      : legacyDate === "week"
        ? addDays(today, 7)
        : legacyDate === "month"
          ? addDays(today, 30)
          : ""
  );
  const region = searchParams.get("region") ?? "all";
  const prefecture = searchParams.get("pref") ?? "all";
  const type = searchParams.get("type") ?? "all";
  const status = (searchParams.get("status") ?? "all") as StatusFilter;
  const sale = (searchParams.get("sale") === "soon"
    ? "upcoming"
    : searchParams.get("sale") ?? "all") as SaleFilter;
  const tier = searchParams.get("tier") ?? "all";
  const sort = (searchParams.get("sort") ?? "date") as SortKey;
  const followedOnly = searchParams.get("followed") === "1";
  const officialOnly = searchParams.get("official") === "1";
  const query = searchParams.get("q") ?? "";
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [paging, setPaging] = useState({ key: "", limit: PAGE_SIZE });
  const mobileQueryRef = useRef<HTMLInputElement>(null);
  const desktopQueryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileFiltersOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileFiltersOpen]);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === "all" || (key === "view" && value === "list")) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    next.delete("date");
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    let list = events.filter((event) =>
      status === "ended" ? event.status === "ended" : event.date >= today,
    );
    if (query) list = list.filter((event) => matchQuery(event, query, artistById, venueById));
    if (start) list = list.filter((event) => event.date >= start);
    if (end) list = list.filter((event) => event.date <= end);
    if (followedOnly) {
      list = list.filter((event) =>
        event.artistIds.some((artistId) => followedSet.has(artistId)),
      );
    }
    if (officialOnly) {
      list = list.filter((event) =>
        ticketOffersOf(event).some((offer) => offer.urlKind === "event_detail"),
      );
    }
    if (sale === "open") {
      list = list.filter((event) => actionableTicketOffersOf(event).some((offer) => offer.saleStatus === "open"));
    }
    if (sale === "upcoming") {
      list = list.filter((event) => actionableTicketOffersOf(event).some((offer) => offer.saleStatus === "not_started"));
    }
    if (region !== "all") {
      const prefectureIds = new Set(
        prefectures
          .filter((item) => item.region === region)
          .map((item) => item.id),
      );
      list = list.filter((event) => {
        const venue = venueById.get(event.venueId);
        return venue ? prefectureIds.has(venue.prefecture) : false;
      });
    }
    if (prefecture !== "all") {
      list = list.filter(
        (event) => venueById.get(event.venueId)?.prefecture === prefecture,
      );
    }
    if (tier !== "all") {
      list = list.filter((event) => venueById.get(event.venueId)?.tier === tier);
    }
    if (type !== "all") {
      list = list.filter((event) => event.type === (type as EventType));
    }
    if (status === "selling") {
      list = list.filter((event) => ["lottery", "on_sale", "resale"].includes(event.status));
    }
    if (status === "sold_out") list = list.filter((event) => event.status === "sold_out");
    if (status === "announced") list = list.filter((event) => event.status === "announced");

    return [...list].sort((left, right) => {
      if (sort === "deadline") {
        const leftAction = actionDate(left) ?? "9999-12-31";
        const rightAction = actionDate(right) ?? "9999-12-31";
        const compared = leftAction.localeCompare(rightAction);
        if (compared !== 0) return compared;
      }
      if (sort === "price") {
        const leftPrice = minPrice(left) ?? Number.MAX_SAFE_INTEGER;
        const rightPrice = minPrice(right) ?? Number.MAX_SAFE_INTEGER;
        if (leftPrice !== rightPrice) return leftPrice - rightPrice;
      }
      const dateCompared = left.date.localeCompare(right.date);
      return dateCompared !== 0 ? dateCompared : left.startTime.localeCompare(right.startTime);
    });
  }, [artistById, end, events, followedOnly, followedSet, officialOnly, prefecture, query, region, sale, sort, start, status, tier, today, type, venueById]);

  const activePrefectures = region === "all"
    ? prefectures
    : prefectures.filter((item) => item.region === (region as RegionId));
  const mapEventIds = useMemo(() => filtered.map((event) => event.id), [filtered]);
  // 换筛选条件就回到第一页，不需要额外的 effect 去重置。
  const filterKey = searchParams.toString();
  const limit = paging.key === filterKey ? paging.limit : PAGE_SIZE;
  const shown = useMemo(() => filtered.slice(0, limit), [filtered, limit]);
  const dateGroups = useMemo(() => {
    const groups = new Map<string, EventSummary[]>();
    for (const event of shown) {
      const group = groups.get(event.date);
      if (group) group.push(event);
      else groups.set(event.date, [event]);
    }
    return [...groups.entries()];
  }, [shown]);
  const moreFilterCount = [sale, status, type, tier].filter((value) => value !== "all").length + (officialOnly ? 1 : 0);
  const clearAll = () => router.replace(view === "list" ? pathname : `${pathname}?view=${view}`, { scroll: false });
  const renderRow = (event: EventSummary, showDate: boolean) => (
    <EventRow key={event.id} event={event} showDate={showDate} artists={event.artistIds.map((id) => artistById.get(id)).filter((artist): artist is ArtistSummary => Boolean(artist))} venue={venueById.get(event.venueId)} />
  );

  const activeFilters: { key: string; label: string; clear: Record<string, null> }[] = [
    ...(start || end ? [{ key: "date", label: `日期 ${start || "不限"} ～ ${end || "不限"}`, clear: { start: null, end: null } }] : []),
    ...(region !== "all" ? [{ key: "region", label: regionNames[region as RegionId]?.zh ?? region, clear: { region: null, pref: null } }] : []),
    ...(prefecture !== "all" ? [{ key: "pref", label: prefectures.find((item) => item.id === prefecture)?.nameZh ?? prefecture, clear: { pref: null } }] : []),
    ...(type !== "all" ? [{ key: "type", label: { oneman: "ワンマン", taiban: "対バン", fes: "音乐节", idol_seiyu: "偶像／声优", release_event: "リリイベ" }[type] ?? type, clear: { type: null } }] : []),
    ...(status !== "all" ? [{ key: "status", label: { selling: "受付／发售中", sold_out: "已售罄", announced: "已公布", ended: "已结束" }[status] ?? status, clear: { status: null } }] : []),
    ...(sale !== "all" ? [{ key: "sale", label: sale === "open" ? "售票／受付中" : "即将开票", clear: { sale: null } }] : []),
    ...(tier !== "all" ? [{ key: "tier", label: TIER_LABEL[tier as VenueTier] ?? tier, clear: { tier: null } }] : []),
    ...(followedOnly ? [{ key: "followed", label: "仅关注艺人", clear: { followed: null } }] : []),
    ...(officialOnly ? [{ key: "official", label: "有具体购票页", clear: { official: null } }] : []),
    ...(sort !== "date" ? [{ key: "sort", label: sort === "deadline" ? "按最近截止" : "按最低价格", clear: { sort: null } }] : []),
  ];

  const renderViewTabs = () => (
    <div className="inline-flex rounded-full border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-card-dark">
      {VIEW_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          aria-pressed={view === tab.key}
          onClick={() => update({ view: tab.key })}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
            view === tab.key ? "bg-brand text-white" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          {tab.icon}{tab.label}
        </button>
      ))}
    </div>
  );

  const toggleClass = (active: boolean) =>
    `inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-medium ${
      active
        ? "border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        : "border-zinc-200 bg-white text-zinc-600 hover:border-violet-400 dark:border-zinc-700 dark:bg-card-dark dark:text-zinc-300"
    }`;

  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  // 周日当天仍算「本周末」，不跳到下一周。
  const saturday = weekday === 0 ? today : addDays(today, 6 - weekday);
  const sunday = weekday === 0 ? today : addDays(saturday, 1);
  const quickRanges = [
    { label: "今天", start: today, end: today },
    { label: "本周末", start: saturday, end: sunday },
    { label: "7 天", start: today, end: addDays(today, 7) },
    { label: "30 天", start: today, end: addDays(today, 30) },
  ];

  const renderPrimaryFilters = () => (
    <>
      <div className="col-span-2 flex min-w-0 items-end gap-1.5">
        <label className="min-w-0 flex-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          开始日期
          <input type="date" value={start} onChange={(event) => update({ start: event.target.value || null })} className={`mt-1 block w-full min-w-0 ${FIELD}`} />
        </label>
        <label className="min-w-0 flex-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          结束日期
          <input type="date" value={end} onChange={(event) => update({ end: event.target.value || null })} className={`mt-1 block w-full min-w-0 ${FIELD}`} />
        </label>
      </div>
      <div className="col-span-2 grid grid-cols-4 gap-1.5 md:flex">
        {quickRanges.map((quick) => {
          const active = start === quick.start && end === quick.end;
          return (
            <button key={quick.label} type="button" aria-pressed={active} onClick={() => update(active ? { start: null, end: null } : { start: quick.start, end: quick.end })} className={toggleClass(active)}>{quick.label}</button>
          );
        })}
      </div>
      <Select label="地区" value={region} onChange={(value) => update({ region: value, pref: null })} options={[
        { value: "all", label: "全部地区" },
        ...Object.entries(regionNames).map(([value, name]) => ({ value, label: name.zh })),
      ]} />
      <Select label="都道府县" value={prefecture} onChange={(value) => update({ pref: value })} options={[
        { value: "all", label: "全部都道府县" },
        ...activePrefectures.map((item) => ({ value: item.id, label: item.nameZh })),
      ]} />
      <button type="button" aria-pressed={followedOnly} onClick={() => update({ followed: followedOnly ? null : "1" })} className={toggleClass(followedOnly)}>
        {followedOnly && <Check size={14} />} 仅关注艺人
      </button>
    </>
  );

  const renderMoreFilters = () => (
    <>
      <Select label="售票阶段" value={sale} onChange={(value) => update({ sale: value })} options={[
        { value: "all", label: "全部售票阶段" },
        { value: "open", label: "售票／受付中" },
        { value: "upcoming", label: "即将开票" },
      ]} />
      <Select label="公演状态" value={status} onChange={(value) => update({ status: value })} options={[
        { value: "all", label: "全部状态" },
        { value: "selling", label: "受付／发售中" },
        { value: "announced", label: "已公布" },
        { value: "sold_out", label: "已售罄" },
        { value: "ended", label: "已结束" },
      ]} />
      <Select label="公演类型" value={type} onChange={(value) => update({ type: value })} options={[
        { value: "all", label: "全部类型" },
        { value: "oneman", label: "ワンマン" },
        { value: "idol_seiyu", label: "偶像／声优" },
        { value: "taiban", label: "対バン" },
        { value: "fes", label: "音乐节" },
        { value: "release_event", label: "リリイベ" },
      ]} />
      <Select label="场馆等级" value={tier} onChange={(value) => update({ tier: value })} options={[
        { value: "all", label: "全部场馆等级" },
        { value: "livehouse", label: "Livehouse" },
        { value: "hall", label: "音乐厅" },
        { value: "arena", label: "竞技馆" },
        { value: "dome", label: "巨蛋" },
        { value: "stadium", label: "体育场" },
      ] satisfies { value: VenueTier | "all"; label: string }[]} />
      <button type="button" aria-pressed={officialOnly} onClick={() => update({ official: officialOnly ? null : "1" })} className={toggleClass(officialOnly)}>
        {officialOnly && <Check size={14} />} 有具体购票页
      </button>
    </>
  );

  const renderSort = () => (
    <Select label="排序" value={sort} onChange={(value) => update({ sort: value })} options={[
      { value: "date", label: "按公演日期" },
      { value: "deadline", label: "按最近截止" },
      { value: "price", label: "按最低价格" },
    ]} />
  );

  const renderActiveFilters = () => activeFilters.length > 0 && (
    <div aria-label="已启用筛选" className="mt-2 flex gap-2 overflow-x-auto pb-1 scrollbar-hide md:flex-wrap md:pb-0">
      {activeFilters.map((filter) => (
        <button key={filter.key} type="button" onClick={() => update(filter.clear)} aria-label={`移除筛选：${filter.label}`} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-violet-50 px-3 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300">
          {filter.label} <X size={12} />
        </button>
      ))}
      <button type="button" onClick={clearAll} className="inline-flex min-h-9 shrink-0 items-center gap-1 px-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        <RotateCcw size={12} /> 清除筛选
      </button>
    </div>
  );

  const renderSearch = (inputRef: React.RefObject<HTMLInputElement | null>, className: string) => (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        update({ q: inputRef.current?.value.trim() || null });
      }}
    >
      <label className="relative block">
        <span className="sr-only">搜索公演</span>
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
        <input
          key={query}
          ref={inputRef}
          type="search"
          defaultValue={query}
          placeholder="搜索艺人、场地或巡演"
          className="h-11 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-violet-400 dark:border-zinc-700 dark:bg-card-dark"
        />
      </label>
      <button type="submit" className="sr-only">执行搜索</button>
    </form>
  );

  return (
    <div>
      <div className="sticky top-14 z-30 -mx-4 border-b border-zinc-200 bg-surface px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-surface-dark">
        <div className="flex items-center gap-2">
          {renderSearch(mobileQueryRef, "min-w-0 flex-1")}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen(true)}
            className="relative inline-flex h-11 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-card-dark dark:text-zinc-300"
          >
            <SlidersHorizontal size={16} /> 筛选
            {activeFilters.length > 0 && <span className="rounded-full bg-violet-600 px-1.5 text-xs text-white">{activeFilters.length}</span>}
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{filtered.length} 场结果</p>
          {renderViewTabs()}
        </div>
        {renderActiveFilters()}
      </div>

      <div className="hidden border-b border-zinc-200 pb-4 md:block dark:border-zinc-800">
        <div className="flex items-center gap-3">
          {renderViewTabs()}
          {renderSearch(desktopQueryRef, "min-w-0 flex-1")}
          {renderSort()}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          {renderPrimaryFilters()}
          <button type="button" aria-expanded={moreFiltersOpen} aria-controls="more-filters" onClick={() => setMoreFiltersOpen((value) => !value)} className={toggleClass(moreFiltersOpen || moreFilterCount > 0)}>
            <SlidersHorizontal size={14} /> 更多筛选{moreFilterCount > 0 && ` · ${moreFilterCount}`}
          </button>
        </div>
        {moreFiltersOpen && (
          <div id="more-filters" className="mt-2 flex flex-wrap items-end gap-2">
            {renderMoreFilters()}
          </div>
        )}
        {renderActiveFilters()}
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/45 md:hidden" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setMobileFiltersOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="mobile-filter-title" className="max-h-[88dvh] w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div>
                <h2 id="mobile-filter-title" className="text-base font-bold">筛选与排序</h2>
                <p className="text-xs text-zinc-400">当前 {filtered.length} 场结果</p>
              </div>
              <button type="button" aria-label="关闭筛选" onClick={() => setMobileFiltersOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"><X size={18} /></button>
            </div>
            <div className="max-h-[calc(88dvh-8rem)] overflow-y-auto p-4 pb-8">
              <div className="grid grid-cols-2 gap-3">
                {renderPrimaryFilters()}
                {renderMoreFilters()}
                {renderSort()}
              </div>
              <div className="mt-5 flex gap-2">
                <button type="button" onClick={clearAll} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"><RotateCcw size={14} /> 清除</button>
                <button type="button" onClick={() => setMobileFiltersOpen(false)} className="min-h-11 flex-[2] rounded-xl bg-violet-600 text-sm font-bold text-white">查看 {filtered.length} 场公演</button>
              </div>
            </div>
          </section>
        </div>
      )}

      <p className="mt-4 mb-3 hidden text-sm text-zinc-500 md:block dark:text-zinc-400">
        <b className="font-semibold text-zinc-900 dark:text-zinc-100">{filtered.length}</b> 场结果
        {query && <> · 搜索「<span className="font-semibold text-brand-strong dark:text-violet-300">{query}</span>」</>}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 px-4 py-14 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          <p>没有符合条件的公演。</p>
          {(activeFilters.length > 0 || query) && (
            <button type="button" onClick={clearAll} className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-xl border border-zinc-300 px-4 font-semibold text-zinc-700 hover:border-violet-400 dark:border-zinc-700 dark:text-zinc-200">
              <RotateCcw size={14} /> 清除筛选
            </button>
          )}
        </div>
      ) : view === "map" ? (
        <div className="mt-4 h-[calc(100dvh-14rem)] min-h-[520px] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
          <MapClient eventIds={mapEventIds} events={events} venues={venues} />
        </div>
      ) : view === "calendar" ? (
        <div className="mt-4">
          <MonthCalendar events={filtered} artistById={artistById} venueById={venueById} today={today} />
        </div>
      ) : (
        <>
          {sort === "date" ? (
            <div className="mt-4 space-y-6">
              {dateGroups.map(([date, dateEvents]) => {
                const relative = relativeDayLabel(date);
                return (
                  <section key={date} aria-label={formatJaDate(date)}>
                    <h2 className="mb-2 flex items-baseline gap-2 text-base font-bold tabular-nums">
                      {formatJaDate(date)}
                      {relative && <span className="text-xs font-semibold text-violet-700 dark:text-violet-300">{relative}</span>}
                      <span className="text-xs font-normal text-zinc-500">{dateEvents.length} 场</span>
                    </h2>
                    <div className="space-y-2">
                      {dateEvents.map((event) => renderRow(event, false))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-2">{shown.map((event) => renderRow(event, true))}</div>
          )}
          {filtered.length > shown.length && (
            <div className="py-6 text-center">
              <button type="button" onClick={() => setPaging({ key: filterKey, limit: limit + PAGE_SIZE })} className="min-h-11 rounded-xl border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-700 hover:border-violet-400 dark:border-zinc-700 dark:bg-card-dark dark:text-zinc-200">
                再显示 {Math.min(PAGE_SIZE, filtered.length - shown.length)} 场
              </button>
              <p className="mt-2 text-xs text-zinc-500">已显示 {shown.length} / {filtered.length}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
