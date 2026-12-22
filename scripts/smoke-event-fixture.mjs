import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const DAY_MS = 86_400_000;

function addMinutes(time, minutes) {
  const [hour, minute] = time.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  if (total >= 24 * 60) return null;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

const hasOfficialTime = (event) =>
  Number(event.ticketOffers.some((offer) => offer.startAt || offer.endAt));

/**
 * 从正式演出库选一场可用于浏览器测试的未来演出。
 * 演出库每次发布都会整体更新，固定 Event ID 会随数据过期，因此按条件选取：
 * 标题唯一、单一艺人、有官方票务渠道、距今至少 14 天；优先已公布受付时间的，再取日期最晚的一场。
 */
export async function pickSmokeEvent(root, now = new Date()) {
  const readData = async (name) =>
    JSON.parse(await readFile(resolve(root, "src/data", name), "utf8"));
  const events = await readData("events.json");
  const artists = [...await readData("artists.json"), ...await readData("artists-ingested.json")];
  const venues = [...await readData("venues.json"), ...await readData("venues-ingested.json")];
  const earliest = new Date(now.getTime() + 14 * DAY_MS).toISOString().slice(0, 10);
  const titleCount = new Map();
  for (const event of events) {
    titleCount.set(event.titleJa, (titleCount.get(event.titleJa) ?? 0) + 1);
  }
  const event = events
    .filter((item) =>
      item.date >= earliest &&
      item.artistIds.length === 1 &&
      item.ticketOffers?.length > 0 &&
      titleCount.get(item.titleJa) === 1 &&
      // 交通段用例需要在演出当天、开演后两小时内。
      addMinutes(item.startTime, 120))
    .sort((a, b) => hasOfficialTime(b) - hasOfficialTime(a) || b.date.localeCompare(a.date) || a.id.localeCompare(b.id))[0];
  if (!event) {
    throw new Error(`正式演出库中没有 ${earliest} 之后、带官方票务渠道的单艺人演出；请先更新演出数据`);
  }
  const artist = artists.find((item) => item.id === event.artistIds[0]);
  const venue = venues.find((item) => item.id === event.venueId);
  if (!artist || !venue) throw new Error(`演出 ${event.id} 的艺人或场馆不存在`);
  return {
    event,
    artist,
    venue,
    nextDate: new Date(Date.parse(`${event.date}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10),
    legDepartAt: `${event.date}T${addMinutes(event.startTime, 60)}`,
    legArriveAt: `${event.date}T${addMinutes(event.startTime, 120)}`,
  };
}
