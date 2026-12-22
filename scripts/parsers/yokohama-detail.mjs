import * as cheerio from "cheerio";
import { toIsoDate } from "../event-ingest-lib.mjs";
import { parseEventJsonLd } from "./structured-event.mjs";
import { parseTicketText } from "./ticket-text.mjs";
import { isSpecificTicketUrl } from "./ticket-url.mjs";

function clean(value) {
  return String(value ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyOfficialLink(url, label) {
  if (isSpecificTicketUrl(url)) return "ticket_detail";
  if (/主催|問い合わせ|連絡先/u.test(label)) return "promoter_official";
  if (/web\s*サイト|公式|artist/iu.test(label)) return "artist_official";
  return null;
}

function ticketDetails(lines) {
  const byDate = {};
  const ticketTypes = [];
  const generic = parseTicketText(lines.join(" "));
  const dated = lines.some((line) => /20\d{2}年\d{1,2}月\d{1,2}日/u.test(line));
  for (const line of lines) {
    const day = line.match(/^(20\d{2})年(\d{1,2})月(\d{1,2})日[（(][日月火水木金土][）)]\s*(.*)$/u);
    const date = day && toIsoDate(day[1], day[2], day[3]);
    if (dated && !date) continue;
    const value = day ? day[4] : line;
    const match = value.match(/^■?([^¥￥※]{1,50}?(?:席|指定|立見))[\s：:/／]*(?:[¥￥]\s*([\d,]+)円?|([\d,]+)円)\s*([（(]税込[)）])?$/u);
    if (!match || match[1].includes("円")) continue;
    const priceJpy = Number((match[2] ?? match[3]).replaceAll(",", ""));
    if (!Number.isInteger(priceJpy) || priceJpy <= 0) continue;
    const type = { name: match[1], priceJpy, taxIncluded: match[4] ? true : null, notes: [] };
    if (date) {
      const info = byDate[date] ??= { ticketTypes: [], prices: [] };
      info.ticketTypes.push(type);
      info.prices.push(priceJpy);
    } else {
      ticketTypes.push(type);
    }
  }
  // Never promote the first date, an upgrade or a multi-day pass to a common price.
  if (dated || ticketTypes.length || /アップグレード|\d+days|通し券/iu.test(lines.join(" "))) {
    return {
      byDate,
      ticketTypes,
      prices: [...new Set(ticketTypes.map((item) => item.priceJpy))].sort((a, b) => a - b),
      additionalFees: generic.additionalFees,
    };
  }
  return generic;
}

export function parseYokohamaArenaDetail(html, sourceUrl) {
  const $ = cheerio.load(html);
  const table = $("table.event_detail_table").first();
  const structured = parseEventJsonLd(html);
  if (!table.length && $("p.notFound").text().includes("ページは見つかりませんでした")) {
    return {
      ok: true,
      unavailable: true,
      additionalFees: [],
      ticketTypes: [],
      prices: [],
      eligibility: [],
      purchaseUrls: [],
      discoveredLinks: [],
      structured,
    };
  }
  if (!table.length) {
    return {
      ok: false,
      reason: "横浜アリーナ详情页缺少 table.event_detail_table，页面结构可能已变化",
      additionalFees: [],
      eligibility: [],
      purchaseUrls: [],
      discoveredLinks: [],
      structured,
    };
  }

  const rows = {};
  const ticketLines = [];
  table.find("tr").each((_, element) => {
    const cells = $(element).find("th,td").toArray().map((cell) =>
      clean($(cell).text()),
    );
    if (/^(?:料金|チケット|席種|価格)$/u.test(cells[0])) {
      const cell = $(element).find("td").clone();
      cell.find("br").replaceWith("\n");
      ticketLines.push(...cell.text().split(/\n/u).map(clean).filter(Boolean));
    }
    if (cells.length >= 2 && cells[0]) {
      rows[cells[0]] = cells.slice(1).join(" ");
    }
  });
  const ticketInfo = ticketDetails(ticketLines);
  const discoveredLinks = [];
  table.find("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    if (!href) return;
    const absolute = new URL(href, sourceUrl).href;
    const rowLabel = clean($(element).closest("tr").find("th").first().text());
    const role = classifyOfficialLink(absolute, rowLabel);
    if (role) discoveredLinks.push({ role, url: absolute });
  });
  const purchaseUrls = discoveredLinks
    .filter((link) => link.role === "ticket_detail")
    .map((link) => link.url);

  return {
    ok: true,
    artistText: rows["アーティスト"],
    scheduleText: rows["日程"],
    additionalFees: ticketInfo.additionalFees,
    byDate: ticketInfo.byDate,
    ticketTypes: ticketInfo.ticketTypes,
    prices: ticketInfo.prices,
    eligibility: [],
    purchaseUrls: [...new Set(purchaseUrls)],
    discoveredLinks: discoveredLinks.filter(
      (link, index, links) =>
        links.findIndex(
          (candidate) =>
            candidate.role === link.role && candidate.url === link.url,
        ) === index,
    ),
    structured,
  };
}
