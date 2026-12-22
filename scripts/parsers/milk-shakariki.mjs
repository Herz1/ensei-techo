import * as cheerio from "cheerio";
import { cleanText, normalizeTime, toIsoDate } from "../event-ingest-lib.mjs";

const TITLE = "M!LK ARENA TOUR 2026-2027「シャカリキレボリューション」";
const TITLE_RE = /M!LK\s+ARENA\s+TOUR\s+2026-2027\s*[「"]?シャカリキレボリューション[」"]?/iu;
const OPEN_START_RE = /OPEN\s*(\d{1,2}:\d{2})\s*(?:\/|／)?\s*START\s*(\d{1,2}:\d{2})(?![\d:])/giu;

const VENUES = [
  ["マリンメッセ福岡B館", "マリンメッセ福岡B館"],
  ["ゼビオアリーナ仙台", "ゼビオアリーナ仙台"],
  ["ぴあアリーナMM", "ぴあアリーナMM"],
  ["Aichi Sky Expo(愛知県国際展示場) ホールA", "Aichi Sky Expo(愛知県国際展示場) ホールA"],
  ["大阪城ホール", "大阪城ホール"],
  ["横浜アリーナ", "横浜アリーナ"],
];

function monthKey(date) {
  return date.slice(0, 7);
}

function allowedMonthKeys(months) {
  return new Set(months.map(({ year, month }) =>
    `${Number(year)}-${String(Number(month)).padStart(2, "0")}`,
  ));
}

function compact(value) {
  return value.normalize("NFKC").replace(/\s+/gu, "");
}

function parseSchedule($) {
  const records = new Map();
  for (const item of $("#schedule .schedule-item")) {
    const place = cleanText($(item).find(".schedule-venue-name").text());
    if (!place) continue;
    const venueName = VENUES.find(([marker]) => compact(marker) === compact(place))?.[1] ?? place;

    for (const day of $(item).find(".schedule-date")) {
      const parts = cleanText($(day).text()).normalize("NFKC")
        .match(/^(20\d{2})\s*(\d{1,2})\.(\d{1,2})(?:\s*\([^)]*\))?$/u);
      const date = parts && toIsoDate(parts[1], parts[2], parts[3]);
      if (!date) continue;
      const times = cleanText($(day).next(".schedule-time").text()).normalize("NFKC");
      for (const [, open, start] of times.matchAll(OPEN_START_RE)) {
        const openTime = normalizeTime(open);
        const startTime = normalizeTime(start);
        if (!openTime || !startTime) continue;
        records.set([date, venueName, startTime].join("|"), {
          title: TITLE,
          artistNames: ["M!LK"],
          venueName,
          date,
          openTime,
          startTime,
        });
      }
    }
  }
  return [...records.values()];
}

function ticketTypesFrom($) {
  const types = [];
  for (const row of $("#ticket .price-table tr")) {
    const name = cleanText($(row).find("th").text());
    const text = cleanText($(row).find("td").text()).normalize("NFKC");
    const priceJpy = Number(text.match(/^([\d,]+)\s*円/u)?.[1].replaceAll(",", ""));
    if (name && Number.isSafeInteger(priceJpy) && priceJpy > 0) {
      types.push({ name, priceJpy, taxIncluded: true, notes: [] });
    }
  }
  return types;
}

export function parseMilkShakariki(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  const $ = cheerio.load(html);
  const headings = cleanText($("h1, h2, h3").text()).normalize("NFKC");
  if (!TITLE_RE.test(headings)) {
    return {
      ok: false,
      reason: "M!LK official page 缺少 Shakariki tour 标识",
      records: [],
      tourMonths: [],
      allRecordCount: 0,
    };
  }

  const allRecords = parseSchedule($);
  if (!allRecords.length) {
    return {
      ok: false,
      reason: "Shakariki 页面未解析到明确日期/OPEN/START/会场记录",
      records: [],
      tourMonths: [],
      allRecordCount: 0,
    };
  }

  const ticketTypes = ticketTypesFrom($);
  const pricesJpy = [...new Set(ticketTypes.map((item) => item.priceJpy))].sort((a, b) => a - b);
  const allowed = allowedMonthKeys(months);
  const tourMonths = [...new Set(allRecords.map((record) => monthKey(record.date)))].sort();
  const records = allRecords
    .filter((record) => allowed.has(monthKey(record.date)))
    .map((record) => ({
      ...record,
      ticketTypes,
      pricesJpy,
    }));

  return {
    ok: true,
    records,
    tourMonths,
    allRecordCount: allRecords.length,
  };
}
