import assert from "node:assert/strict";
import { parseTakuyaCheckpoint } from "./parsers/takuya-checkpoint.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10520";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">TAKUYA KIMURA Live Tour 2026 Checkpoint</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"兵庫県", "str_itemPlace":"GLION ARENA KOBE", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-06", "str_itemPlacePref":"兵庫県", "str_itemPlace":"GLION ARENA KOBE", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-26", "str_itemPlacePref":"ソウル", "str_itemPlace":"INSPIRE ARENA", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-07", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-13", "str_itemPlacePref":"台北", "str_itemPlace":"Taipei Music Center", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-14", "str_itemPlacePref":"台北", "str_itemPlace":"Taipei Music Center", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-21", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-22", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-23", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        12,000円(税込)</p>
    </div>
    <div class="p-cs_ticket__block --">
      <p><h4>一般チケット(プレイガイド)</h4><br />
        12,500円(税込)<br/>発売中 【福岡公演】</p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseTakuyaCheckpoint(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 6);
assert.deepEqual(all.tourMonths, ["2026-09", "2026-10", "2026-11"]);
assert.deepEqual(all.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-09-05", "GLION ARENA KOBE", "17:00"],
  ["2026-09-06", "GLION ARENA KOBE", "17:00"],
  ["2026-10-07", "マリンメッセ福岡A館", "17:00"],
  ["2026-11-21", "ららアリーナ 東京ベイ", "18:00"],
  ["2026-11-22", "ららアリーナ 東京ベイ", "17:00"],
  ["2026-11-23", "ららアリーナ 東京ベイ", "17:00"],
]);
assert.equal(all.records.some((item) => item.date === "2026-09-26"), false);
assert.equal(all.records.some((item) => item.date === "2026-11-13"), false);
assert.equal(all.records.some((item) => item.date === "2026-11-14"), false);
assert.equal(all.records.every((item) => item.openTime === undefined), true);

const fukuoka = all.records.find((item) => item.venueName === "マリンメッセ福岡A館");
assert.deepEqual(fukuoka?.ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 12000, taxIncluded: true, notes: [] },
  { name: "一般チケット", priceJpy: 12500, taxIncluded: true, notes: ["福岡公演"] },
]);
assert.deepEqual(fukuoka?.pricesJpy, [12000, 12500]);

const lala = all.records.find((item) => item.venueName === "ららアリーナ 東京ベイ");
assert.deepEqual(lala?.ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 12000, taxIncluded: true, notes: [] },
]);
assert.deepEqual(lala?.pricesJpy, [12000]);

const futureWindow = parseTakuyaCheckpoint(html, sourceUrl, {
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
  ],
});
assert.equal(futureWindow.records.length, 4);
assert.deepEqual(futureWindow.records.map((item) => item.date), [
  "2026-10-07",
  "2026-11-21",
  "2026-11-22",
  "2026-11-23",
]);
assert.equal(futureWindow.records.some((item) => item.date === "2026-11-29"), false);

const outside = parseTakuyaCheckpoint(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 6);
assert.deepEqual(outside.tourMonths, ["2026-09", "2026-10", "2026-11"]);

const missingTitle = parseTakuyaCheckpoint(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("TAKUYA KIMURA Checkpoint source smoke: ok");
