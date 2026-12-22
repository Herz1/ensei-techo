import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "MILESixTONES（スタジアムツアー）";
const TITLE_RE = /MILE\s*SixTONES\s*[（(](?:スタジアムツアー|Stadium\s+Tour)[）)]/iu;

const VENUES = [
  ["味の素スタジアム", "味の素スタジアム"],
  ["ヤンマースタジアム長居", "ヤンマースタジアム長居"],
  ["日産スタジアム", "日産スタジアム"],
];

export function parseSixTonesMile(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["SixTONES"],
    venues: VENUES,
  });
}
