import assert from "node:assert/strict";
import { parseSnowManAllSuite } from "./parsers/snowman-all-suite.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10578";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">Snow Man DOME TOUR 2026-2027 ALL SUITE</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-10-30", "str_itemPlacePref":"北海道", "str_itemPlace":"大和ハウス プレミストドーム（札幌ドーム）", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-31", "str_itemPlacePref":"北海道", "str_itemPlace":"大和ハウス プレミストドーム（札幌ドーム）", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-01", "str_itemPlacePref":"北海道", "str_itemPlace":"大和ハウス プレミストドーム（札幌ドーム）", "str_itemTime":\`15:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-26", "str_itemPlacePref":"愛知県", "str_itemPlace":"バンテリンドーム ナゴヤ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-27", "str_itemPlacePref":"愛知県", "str_itemPlace":"バンテリンドーム ナゴヤ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-28", "str_itemPlacePref":"愛知県", "str_itemPlace":"バンテリンドーム ナゴヤ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-29", "str_itemPlacePref":"愛知県", "str_itemPlace":"バンテリンドーム ナゴヤ", "str_itemTime":\`15:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-04", "str_itemPlacePref":"福岡県", "str_itemPlace":"みずほPayPayドーム福岡", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-05", "str_itemPlacePref":"福岡県", "str_itemPlace":"みずほPayPayドーム福岡", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-06", "str_itemPlacePref":"福岡県", "str_itemPlace":"みずほPayPayドーム福岡", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-23", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ドーム", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-24", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ドーム", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-25", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ドーム", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-12-26", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ドーム", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2027-01-04", "str_itemPlacePref":"大阪府", "str_itemPlace":"京セラドーム大阪", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2027-01-05", "str_itemPlacePref":"大阪府", "str_itemPlace":"京セラドーム大阪", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2027-01-06", "str_itemPlacePref":"大阪府", "str_itemPlace":"京セラドーム大阪", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2027-01-07", "str_itemPlacePref":"大阪府", "str_itemPlace":"京セラドーム大阪", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        11,000円(税込)</p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const currentWindow = parseSnowManAllSuite(html, sourceUrl, {
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
});
assert.equal(currentWindow.ok, true);
assert.equal(currentWindow.allRecordCount, 18);
assert.deepEqual(currentWindow.tourMonths, [
  "2026-10",
  "2026-11",
  "2026-12",
  "2027-01",
]);
assert.equal(currentWindow.records.length, 14);
assert.deepEqual(currentWindow.records.slice(0, 3).map((item) => [
  item.date,
  item.venueName,
  item.openTime,
  item.startTime,
]), [
  ["2026-10-30", "札幌ドーム", undefined, "17:00"],
  ["2026-10-31", "札幌ドーム", undefined, "17:00"],
  ["2026-11-01", "札幌ドーム", undefined, "15:00"],
]);
assert.equal(currentWindow.records.at(-1).date, "2026-12-26");
assert.equal(currentWindow.records.at(-1).venueName, "東京ドーム");
assert.deepEqual(currentWindow.records[0].ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 11000, taxIncluded: true, notes: [] },
]);
assert.deepEqual(currentWindow.records[0].pricesJpy, [11000]);

const december = parseSnowManAllSuite(
  html.replace("11,000円(税込)</p>", `11,000円(税込)</p></div>
    <div class="p-cs_ticket__block --">
      <p><strong>一般チケット(プレイガイド)</strong><br/>11,500円(税込)</p>`),
  sourceUrl,
  { months: [{ year: 2026, month: 12 }] },
);
assert.deepEqual(december.records[0].pricesJpy, [11000, 11500]);
assert.equal(currentWindow.records.some((item) => item.startTime === "10:00"), false);

const january = parseSnowManAllSuite(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(january.records.length, 4);
assert.deepEqual(january.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2027-01-04", "京セラドーム大阪", "17:00"],
  ["2027-01-05", "京セラドーム大阪", "17:00"],
  ["2027-01-06", "京セラドーム大阪", "17:00"],
  ["2027-01-07", "京セラドーム大阪", "16:00"],
]);

const outside = parseSnowManAllSuite(html, sourceUrl, {
  months: [{ year: 2027, month: 2 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 18);

const missingTitle = parseSnowManAllSuite(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("Snow Man ALL SUITE source smoke: ok");
