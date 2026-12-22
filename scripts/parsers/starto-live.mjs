import * as cheerio from "cheerio";
import { cleanText, normalizeTime, toIsoDate } from "../event-ingest-lib.mjs";

const ESCAPES = {
  n: "\n", r: "\r", t: "\t", b: "\b", f: "\f",
  '"': '"', "\\": "\\", "/": "/", "`": "`", "$": "$",
};

// 只接受字符串键值的对象数组。反引号允许换行，但不允许模板插值。
function readAssignment(source) {
  let index = 0;

  function take(token) {
    while (/\s/u.test(source[index] ?? "")) index += 1;
    if (source[index] !== token) return false;
    index += 1;
    return true;
  }

  function expect(token) {
    if (!take(token)) throw new SyntaxError("缺少 " + token);
  }

  function readString(allowTemplate) {
    if (!take('"') && !(allowTemplate && take("`"))) throw new SyntaxError("需要字符串");
    const quote = source[index - 1];
    let value = "";
    while (index < source.length) {
      const char = source[index++];
      if (char === quote) return value;
      if (char === "\\") {
        const escaped = source[index++];
        if (escaped === "u") {
          const hex = source.slice(index, index + 4);
          if (!/^[\da-f]{4}$/iu.test(hex)) throw new SyntaxError("无效的 Unicode 转义");
          value += String.fromCharCode(parseInt(hex, 16));
          index += 4;
        } else {
          if (!Object.hasOwn(ESCAPES, escaped)) throw new SyntaxError("无效的转义");
          value += ESCAPES[escaped];
        }
      } else if (quote === "`" && char === "$" && source[index] === "{") {
        throw new SyntaxError("不支持模板插值");
      } else if (quote === '"' && /[\r\n]/u.test(char)) {
        throw new SyntaxError("双引号字符串不能换行");
      } else {
        value += char;
      }
    }
    throw new SyntaxError("字符串未闭合");
  }

  const rows = [];
  expect("=");
  expect("[");
  while (!take("]")) {
    expect("{");
    const row = Object.create(null);
    while (!take("}")) {
      const key = readString(false);
      if (Object.hasOwn(row, key)) throw new SyntaxError("重复字段");
      expect(":");
      row[key] = readString(true);
      if (!take(",")) {
        expect("}");
        break;
      }
    }
    rows.push(row);
    if (!take(",")) {
      expect("]");
      break;
    }
  }
  if (!take(";") && index < source.length) throw new SyntaxError("数组结尾异常");
  return rows;
}

function liveItems($) {
  for (const script of $("script:not([src])")) {
    const text = $(script).text();
    const declaration = text.match(/^\s*const\s+live_info_item\b/mu);
    if (!declaration) continue;
    try {
      return { rows: readAssignment(text.slice(declaration.index + declaration[0].length)) };
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { reason: "live_info_item 数组格式错误：" + error.message };
    }
  }
  return { reason: "缺少 live_info_item 数组" };
}

function fieldText(value = "") {
  if (!/[<&]/u.test(value)) return cleanText(value);
  const fragment = cheerio.load(value, null, false);
  fragment("br").replaceWith(" ");
  return cleanText(fragment.root().text().replace(/<[^>]*>/gu, " "));
}

function compact(value) {
  return value.normalize("NFKC").replace(/\s+/gu, "");
}

function performances(rows, venues, include) {
  const names = new Map(venues.map(([marker, name]) => [compact(marker), name]));
  const records = new Map();
  for (const row of rows) {
    const parts = fieldText(row.str_itemDate).match(/^(20\d{2})-(\d{1,2})-(\d{1,2})$/u);
    const date = parts && toIsoDate(parts[1], parts[2], parts[3]);
    const place = fieldText(row.str_itemPlace);
    if (!date || !place) continue;
    const canonical = names.get(compact(place));
    const prefecture = fieldText(row.str_itemPlacePref);
    if (include && !include({ date, canonical, prefecture, place })) continue;

    const venueName = canonical ?? place;
    const times = fieldText(row.str_itemTime).normalize("NFKC");
    for (const [time] of times.matchAll(/(?<![\d:])\d{1,2}:\d{2}(?![\d:])/gu)) {
      const startTime = normalizeTime(time);
      if (!startTime) continue;
      records.set(`${date}|${venueName}|${startTime}`, { date, venueName, startTime });
    }
  }
  return [...records.values()];
}

export function standardTicketTypes(text) {
  const types = [
    ["ファミリークラブ会員チケット", /ファミリークラブ会員チケット\s*([\d,]+)\s*円\s*\(税込\)/u],
    ["一般チケット", /一般チケット(?:\s*\(プレイガイド\))?\s*([\d,]+)\s*円\s*\(税込\)/u],
  ];
  return types.flatMap(([name, pattern]) => {
    const priceJpy = Number(text.match(pattern)?.[1].replaceAll(",", ""));
    return Number.isSafeInteger(priceJpy) && priceJpy > 0
      ? [{ name, priceJpy, taxIncluded: true, notes: [] }]
      : [];
  });
}

function failure(reason) {
  return { ok: false, reason, records: [], tourMonths: [], allRecordCount: 0 };
}

export function parseStartoLive(html, months, {
  title, titlePattern, artistNames, venues, include, ticketFacts,
}) {
  const $ = cheerio.load(html);
  if (!titlePattern.test(cleanText($("h1").text()).normalize("NFKC"))) {
    return failure(`官方页面缺少 ${title} 标识`);
  }

  const { rows, reason } = liveItems($);
  if (reason) return failure(reason);
  const allRecords = performances(rows, venues, include);
  if (!allRecords.length) return failure(`${title} 的 live_info_item 未解析到有效目标场次`);

  const tickets = cleanText($("#ticket").text()).normalize("NFKC");
  const allowed = new Set(months.map(({ year, month }) =>
    `${Number(year)}-${String(Number(month)).padStart(2, "0")}`,
  ));
  const tourMonths = [...new Set(allRecords.map(({ date }) => date.slice(0, 7)))].sort();
  const records = allRecords
    .filter(({ date }) => allowed.has(date.slice(0, 7)))
    .map((record) => {
      const facts = ticketFacts
        ? ticketFacts(tickets, record.venueName)
        : { ticketTypes: standardTicketTypes(tickets) };
      const pricesJpy = [...new Set(facts.ticketTypes.map((item) => item.priceJpy))].sort((a, b) => a - b);
      return { title, artistNames, ...record, openTime: undefined, ...facts, pricesJpy };
    });

  return { ok: true, records, tourMonths, allRecordCount: allRecords.length };
}
