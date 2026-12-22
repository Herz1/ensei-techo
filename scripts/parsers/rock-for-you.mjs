import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "ROCK FOR YOU LIVE TOUR";
const TITLE_RE = /ROCK\s+FOR\s+YOU\s+LIVE\s+TOUR/iu;

const TARGET_VENUES = [
  ["Zepp Haneda（TOKYO）", "Zepp Haneda(TOKYO)"],
  ["SENDAI GIGS", "SENDAI GIGS"],
  ["Zepp Sapporo", "Zepp Sapporo"],
  ["東京ガーデンシアター", "東京ガーデンシアター"],
];

function ticketFacts(text, venueName) {
  const isGarden = venueName === "東京ガーデンシアター";
  const group = isGarden
    ? /【追加\s*東京公演】\s*([\d,]+)円\(税込\)([^【]*)/u
    : /【大阪・愛知・福岡・東京・宮城・北海道公演】\s*([\d,]+)円\(税込\)([^【]*)/u;
  const ticketTypes = [];
  let additionalFeesPublished = false;
  const additionalFees = [];
  for (const block of text.split(/(?=ファミリークラブ会員チケット|一般チケット)/u)) {
    const name = block.match(/^(ファミリークラブ会員チケット|一般チケット)/u)?.[1];
    const match = block.match(group);
    if (!name || !match) continue;
    const priceJpy = Number(match[1].replaceAll(",", ""));
    if (priceJpy > 0) ticketTypes.push({ name, priceJpy, taxIncluded: true, notes: [] });
    if (isGarden && match[2].includes("ドリンク代なし")) additionalFeesPublished = true;
    const amountJpy = Number(match[2].match(/ドリンク代必要\((\d+)円\)/u)?.[1]);
    if (!isGarden && amountJpy > 0 && !additionalFees.length) {
      additionalFees.push({ type: "drink", label: "ドリンク代", amountJpy, required: true });
      additionalFeesPublished = true;
    }
  }
  return { ticketTypes, additionalFees, additionalFeesPublished };
}

export function parseRockForYou(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["横山裕"],
    venues: TARGET_VENUES,
    include: ({ date, canonical }) => date >= "2026-09-20" && Boolean(canonical),
    ticketFacts,
  });
}
