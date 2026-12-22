import assert from "node:assert/strict";
import { createSixTonesMileSourceAdapter } from "./adapters/sixtones-mile-source.mjs";
import { parseSixTonesMile } from "./parsers/sixtones-mile.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10499";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">MILESixTONES（スタジアムツアー）</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"東京都", "str_itemPlace":"味の素スタジアム", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`, "str_itemComm":\`飛田給駅<br />
徒歩5分\`},
  {"str_itemDate":"2026-09-20", "str_itemPlacePref":"東京都", "str_itemPlace":"味の素スタジアム", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-07", "str_itemPlacePref":"大阪府", "str_itemPlace":"ヤンマースタジアム長居", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-08", "str_itemPlacePref":"大阪府", "str_itemPlace":"ヤンマースタジアム長居", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-21", "str_itemPlacePref":"神奈川県", "str_itemPlace":"日産スタジアム", "str_itemTime":\`16:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-22", "str_itemPlacePref":"神奈川県", "str_itemPlace":"日産スタジアム", "str_itemTime":\`16:30\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseSixTonesMile(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 11 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 6);
assert.deepEqual(all.tourMonths, ["2026-09", "2026-11"]);
assert.deepEqual(all.records.map((item) => [
  item.date,
  item.venueName,
  item.openTime,
  item.startTime,
]), [
  ["2026-09-19", "味の素スタジアム", undefined, "17:30"],
  ["2026-09-20", "味の素スタジアム", undefined, "17:30"],
  ["2026-11-07", "ヤンマースタジアム長居", undefined, "17:00"],
  ["2026-11-08", "ヤンマースタジアム長居", undefined, "17:00"],
  ["2026-11-21", "日産スタジアム", undefined, "16:30"],
  ["2026-11-22", "日産スタジアム", undefined, "16:30"],
]);
assert.deepEqual(all.records[0].ticketTypes, []);
assert.deepEqual(all.records[0].pricesJpy, []);
assert.equal(all.records.some((item) => item.startTime === "10:00"), false);
assert.equal(all.records.some((item) => item.startTime === "18:00"), false);

const november = parseSixTonesMile(html, sourceUrl, {
  months: [{ year: 2026, month: 11 }],
});
assert.equal(november.records.length, 4);
assert.deepEqual([...new Set(november.records.map((item) => item.venueName))], [
  "ヤンマースタジアム長居",
  "日産スタジアム",
]);

const outside = parseSixTonesMile(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.deepEqual(outside.tourMonths, ["2026-09", "2026-11"]);

const missingTitle = parseSixTonesMile(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

const missing = parseSixTonesMile(html.replace(/<script>[\s\S]*?<\/script>/u,
  "<div>味の素スタジアム 2026.09.19(土) 17:30</div>"), sourceUrl);
assert.equal(missing.ok, false);
assert.match(missing.reason, /缺少 live_info_item/u);

for (const broken of [
  html.replace("];", ""),
  html.replace("];", '{"str_itemTime": getTime()},];'),
  html.replace("17:30", '${getTime()}'),
  html.replace('", "str_itemPlacePref"', '" "str_itemPlacePref"'),
]) {
  const malformed = parseSixTonesMile(broken, sourceUrl);
  assert.equal(malformed.ok, false);
  assert.match(malformed.reason, /live_info_item 数组格式错误/u);
  assert.deepEqual(malformed.records, []);
}

const empty = parseSixTonesMile(html.replace(/= \[[\s\S]*?\];/u, "= [];"), sourceUrl);
assert.equal(empty.ok, false);
assert.match(empty.reason, /未解析到有效目标场次/u);

const changed = html
  .replace("味の素スタジアム", "新会場 &amp; ホール</span>")
  .replace("17:30", "13:00<br />17:30 / 17:30 / 24:01 / 117:20")
  .replace("2026-09-20", "2026-09-31");
const adapter = createSixTonesMileSourceAdapter({
  months: [{ year: 2026, month: 9 }],
  generatedAt: "2026-12-22T00:00:00Z",
});
const collected = await adapter.collect({
  fetchText: async () => changed,
  getRawEvidence: () => undefined,
  recordParserResult: async () => {},
});
assert.deepEqual(collected.records.map((item) => [item.venueName, item.venueIdHint, item.startTime]), [
  ["新会場 & ホール", undefined, "13:00"],
  ["新会場 & ホール", undefined, "17:30"],
]);

console.log("SixTONES MILE stadium source smoke: ok");
