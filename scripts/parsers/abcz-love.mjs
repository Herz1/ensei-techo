import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "A.B.C-Z Concert Tour 2026 The Way of L.O.V-E";
const TITLE_RE = /A\.B\.C-Z\s+(?:Concert|LIVE)\s+Tour\s+2026\s+The\s+Way\s+of\s+L\.O\.V-E/iu;

const VENUES = [
  ["オリックス劇場", "オリックス劇場"],
  ["刈谷市総合文化センター 大ホール", "刈谷市総合文化センター 大ホール"],
  ["東京ガーデンシアター", "東京ガーデンシアター"],
  ["福岡サンパレス", "福岡サンパレス"],
];

export function parseAbczLove(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["A.B.C-Z"],
    venues: VENUES,
  });
}
