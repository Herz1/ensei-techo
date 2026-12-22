import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "Snow Man DOME TOUR 2026-2027 ALL SUITE";
const TITLE_RE = /Snow\s+Man\s+DOME\s+TOUR\s+2026-2027\s+ALL\s+SUITE/iu;

const VENUES = [
  ["大和ハウス プレミストドーム（札幌ドーム）", "札幌ドーム"],
  ["大和ハウス プレミストドーム", "札幌ドーム"],
  ["バンテリンドーム ナゴヤ", "バンテリンドーム ナゴヤ"],
  ["みずほPayPayドーム福岡", "みずほPayPayドーム福岡"],
  ["東京ドーム", "東京ドーム"],
  ["京セラドーム大阪", "京セラドーム大阪"],
];

export function parseSnowManAllSuite(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["Snow Man"],
    venues: VENUES,
  });
}
