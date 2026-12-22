import assert from "node:assert/strict";
import { parseKamiyamaInputOutput } from "./parsers/kamiyama-input-output.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10551";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">Tomohiro Kamiyama 1st LIVE TOUR 2026 INPUT⇄OUTPUT</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-09-18", "str_itemPlacePref":"東京都", "str_itemPlace":"Zepp Haneda（TOKYO）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"東京都", "str_itemPlace":"Zepp Haneda（TOKYO）", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"東京都", "str_itemPlace":"Zepp Haneda（TOKYO）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-30", "str_itemPlacePref":"愛知県", "str_itemPlace":"Zepp Nagoya", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-01", "str_itemPlacePref":"愛知県", "str_itemPlace":"Zepp Nagoya", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-01", "str_itemPlacePref":"愛知県", "str_itemPlace":"Zepp Nagoya", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-14", "str_itemPlacePref":"大阪府", "str_itemPlace":"Zepp Namba（OSAKA）", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-15", "str_itemPlacePref":"大阪府", "str_itemPlace":"Zepp Namba（OSAKA）", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-15", "str_itemPlacePref":"大阪府", "str_itemPlace":"Zepp Namba（OSAKA）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        9,200円(税込)<font size="2">※別途ドリンク代600円</font></p>
    </div>
    <div class="p-cs_ticket__block --">
      <p><strong>一般チケット(プレイガイド)</strong><br />
        9,700円(税込)<font size="2">※別途ドリンク代600円</font></p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseKamiyamaInputOutput(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 9);
assert.deepEqual(all.tourMonths, ["2026-09", "2026-10"]);
assert.deepEqual(all.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-09-18", "Zepp Haneda(TOKYO)", "18:00"],
  ["2026-09-19", "Zepp Haneda(TOKYO)", "13:00"],
  ["2026-09-19", "Zepp Haneda(TOKYO)", "18:00"],
  ["2026-09-30", "Zepp Nagoya", "19:00"],
  ["2026-10-01", "Zepp Nagoya", "13:00"],
  ["2026-10-01", "Zepp Nagoya", "18:00"],
  ["2026-10-14", "Zepp Namba(OSAKA)", "19:00"],
  ["2026-10-15", "Zepp Namba(OSAKA)", "13:00"],
  ["2026-10-15", "Zepp Namba(OSAKA)", "18:00"],
]);
assert.equal(all.records.every((item) => item.openTime === undefined), true);
assert.deepEqual(all.records[0].ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 9200, taxIncluded: true, notes: [] },
  { name: "一般チケット", priceJpy: 9700, taxIncluded: true, notes: [] },
]);
assert.deepEqual(all.records[0].pricesJpy, [9200, 9700]);
assert.deepEqual(all.records[0].additionalFees, [
  { type: "drink", label: "ドリンク代", amountJpy: 600, required: true },
]);
assert.equal(all.records.some((item) => item.date === "2026-10-21"), false);

const september = parseKamiyamaInputOutput(html, sourceUrl, {
  months: [{ year: 2026, month: 9 }],
});
assert.equal(september.records.length, 4);
assert.deepEqual(september.records.map((item) => item.venueName), [
  "Zepp Haneda(TOKYO)",
  "Zepp Haneda(TOKYO)",
  "Zepp Haneda(TOKYO)",
  "Zepp Nagoya",
]);

const october = parseKamiyamaInputOutput(html, sourceUrl, {
  months: [{ year: 2026, month: 10 }],
});
assert.equal(october.records.length, 5);
assert.equal(october.records.filter((item) => item.venueName === "Zepp Nagoya").length, 2);
assert.equal(october.records.filter((item) => item.venueName === "Zepp Namba(OSAKA)").length, 3);

const outside = parseKamiyamaInputOutput(html, sourceUrl, {
  months: [{ year: 2026, month: 11 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 9);
assert.deepEqual(outside.tourMonths, ["2026-09", "2026-10"]);

const missingTitle = parseKamiyamaInputOutput(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("Tomohiro Kamiyama INPUT⇄OUTPUT source smoke: ok");
