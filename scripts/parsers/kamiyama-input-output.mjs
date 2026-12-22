import { parseStartoLive, standardTicketTypes } from "./starto-live.mjs";

const TITLE = "Tomohiro Kamiyama 1st LIVE TOUR 2026 INPUT⇄OUTPUT";
const TITLE_RE = /Tomohiro\s+Kamiyama\s+1st\s+LIVE\s+TOUR\s+2026\s+INPUT\s*(?:⇄|↔|⇆)\s*OUTPUT/iu;

const VENUES = [
  ["Zepp Haneda（TOKYO）", "Zepp Haneda(TOKYO)"],
  ["Zepp Nagoya", "Zepp Nagoya"],
  ["Zepp Namba（OSAKA）", "Zepp Namba(OSAKA)"],
];

function ticketFacts(text) {
  const amountJpy = Number(text.match(/ドリンク代\s*([\d,]+)\s*円/u)?.[1].replaceAll(",", ""));
  const additionalFees = amountJpy > 0
    ? [{ type: "drink", label: "ドリンク代", amountJpy, required: true }]
    : [];
  return { ticketTypes: standardTicketTypes(text), additionalFees };
}

export function parseKamiyamaInputOutput(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["神山智洋"],
    venues: VENUES,
    ticketFacts,
  });
}
