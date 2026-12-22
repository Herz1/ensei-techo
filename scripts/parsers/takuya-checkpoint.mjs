import { parseStartoLive, standardTicketTypes } from "./starto-live.mjs";

const TITLE = "TAKUYA KIMURA Live Tour 2026 Checkpoint";
const TITLE_RE = /TAKUYA\s+KIMURA\s+Live\s+Tour\s+2026\s+Checkpoint/iu;

const VENUES = [
  ["GLION ARENA KOBE", "GLION ARENA KOBE"],
  ["マリンメッセ福岡A館", "マリンメッセ福岡A館"],
  ["ららアリーナ 東京ベイ", "ららアリーナ 東京ベイ"],
];

function isJapan({ prefecture, place, canonical }) {
  if (/^(?:INSPIRE ARENA|Taipei Music Center)$/iu.test(place)) return false;
  return prefecture ? /[都道府県]$/u.test(prefecture) : Boolean(canonical);
}

function ticketFacts(text, venueName) {
  const ticketTypes = standardTicketTypes(text).flatMap((ticket) => {
    if (ticket.name !== "一般チケット") return [ticket];
    return venueName === "マリンメッセ福岡A館" && text.includes("福岡公演")
      ? [{ ...ticket, notes: ["福岡公演"] }]
      : [];
  });
  return { ticketTypes };
}

export function parseTakuyaCheckpoint(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["木村拓哉"],
    venues: VENUES,
    include: isJapan,
    ticketFacts,
  });
}
