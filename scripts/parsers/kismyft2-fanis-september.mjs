import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "Kis-My-Ft2 LIVE TOUR 2026 fan IS・・・・・・";
const TITLE_RE = /Kis-My-Ft2\s+LIVE\s+TOUR\s+2026\s+fan\s+IS\s*・{3,}/iu;

const SEPTEMBER_VENUES = [
  ["ららアリーナ 東京ベイ", "ららアリーナ 東京ベイ"],
  ["広島グリーンアリーナ", "広島グリーンアリーナ"],
  ["朱鷺メッセ 新潟コンベンションセンター", "朱鷺メッセ"],
];

export function parseKismyft2FanisSeptember(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["Kis-My-Ft2"],
    venues: SEPTEMBER_VENUES,
    include: ({ date }) => date.startsWith("2026-09-"),
  });
}
