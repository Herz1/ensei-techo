import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "NEWS LIVE TOUR 2026 /// KMK";
const TITLE_RE = /NEWS\s+LIVE\s+TOUR\s+2026\s*\/{3}\s*KMK/iu;

const VENUES = [
  ["北海道立総合体育センター（北海きたえーる）", "北海きたえーる"],
  ["マリンメッセ福岡A館", "マリンメッセ福岡A館"],
  ["エコパアリーナ", "静岡エコパアリーナ"],
  ["セキスイハイムスーパーアリーナ", "宮城セキスイハイムスーパーアリーナ"],
  ["有明アリーナ", "有明アリーナ"],
  ["横浜アリーナ", "横浜アリーナ"],
  ["広島グリーンアリーナ", "広島グリーンアリーナ"],
  ["GLION ARENA KOBE", "GLION ARENA KOBE"],
];

export function parseNewsKmk(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["NEWS"],
    venues: VENUES,
  });
}
