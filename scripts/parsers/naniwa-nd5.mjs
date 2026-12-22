import { parseStartoLive } from "./starto-live.mjs";

const TITLE = "なにわ男子 LIVE TOUR 2026 「ND⁵」";
const TITLE_RE = /なにわ男子\s+LIVE\s+TOUR\s+2026\s*[「"]?ND5[」"]?/iu;

const VENUES = [
  ["北海道立総合体育センター（北海きたえーる）", "北海きたえーる"],
  ["マリンメッセ福岡A館", "マリンメッセ福岡A館"],
  ["大阪城ホール", "大阪城ホール"],
  ["横浜アリーナ", "横浜アリーナ"],
  ["セキスイハイムスーパーアリーナ", "宮城セキスイハイムスーパーアリーナ"],
  ["朱鷺メッセ 新潟コンベンションセンター", "朱鷺メッセ"],
  ["あなぶきアリーナ香川", "あなぶきアリーナ香川"],
  ["エコパアリーナ", "静岡エコパアリーナ"],
  ["ららアリーナ 東京ベイ", "ららアリーナ 東京ベイ"],
];

export function parseNaniwaNd5(
  html,
  sourceUrl,
  { months = [] } = {},
) {
  return parseStartoLive(html, months, {
    title: TITLE,
    titlePattern: TITLE_RE,
    artistNames: ["なにわ男子"],
    venues: VENUES,
  });
}
