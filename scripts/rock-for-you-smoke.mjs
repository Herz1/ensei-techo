import assert from "node:assert/strict";
import { parseRockForYou } from "./parsers/rock-for-you.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10505";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">ROCK FOR YOU LIVE TOUR</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-09-18", "str_itemPlacePref":"新潟県", "str_itemPlace":"NIIGATA LOTS", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-20", "str_itemPlacePref":"東京都", "str_itemPlace":"Zepp Haneda（TOKYO）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-21", "str_itemPlacePref":"東京都", "str_itemPlace":"Zepp Haneda（TOKYO）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-23", "str_itemPlacePref":"宮城県", "str_itemPlace":"SENDAI GIGS", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-28", "str_itemPlacePref":"北海道", "str_itemPlace":"Zepp Sapporo", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-29", "str_itemPlacePref":"北海道", "str_itemPlace":"Zepp Sapporo", "str_itemTime":\`19:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-07", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ガーデンシアター", "str_itemTime":\`&lt;em&gt;19:00 (追加公演)&lt;/em&gt;\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        【大阪・愛知・福岡・東京・宮城・北海道公演】<br />
        9,200円(税込)<font size="2">※別途ドリンク代必要(600円)</font><br />
        【香川・岡山・岐阜・広島・熊本・新潟公演】<br />
        8,900円(税込)<font size="2">※別途ドリンク代必要(新潟：500円/その他：600円)</font><br />
        【追加 東京公演】<br />
        9,200円(税込)<font size="2">※ドリンク代なし</font></p>
    </div>
    <div class="p-cs_ticket__block --">
      <p><strong>一般チケット(プレイガイド)</strong><br />
        【大阪・愛知・福岡・東京・宮城・北海道公演】<br />
        9,700円(税込)<font size="2">※別途ドリンク代必要(600円)</font><br />
        【香川・岡山・岐阜・広島・熊本・新潟公演】<br />
        9,400円(税込)<font size="2">※別途ドリンク代必要(新潟：500円/その他：600円)</font><br />
        【追加 東京公演】<br />
        9,700円(税込)<font size="2">※ドリンク代なし</font></p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseRockForYou(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 6);
assert.deepEqual(all.tourMonths, ["2026-09", "2026-10"]);
assert.deepEqual(all.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-09-20", "Zepp Haneda(TOKYO)", "18:00"],
  ["2026-09-21", "Zepp Haneda(TOKYO)", "18:00"],
  ["2026-09-23", "SENDAI GIGS", "18:00"],
  ["2026-09-28", "Zepp Sapporo", "19:00"],
  ["2026-09-29", "Zepp Sapporo", "19:00"],
  ["2026-10-07", "東京ガーデンシアター", "19:00"],
]);
assert.equal(all.records.some((item) => item.date === "2026-09-18"), false);
assert.equal(all.records.some((item) => item.date === "2026-10-13"), false);
assert.equal(all.records.every((item) => item.openTime === undefined), true);

for (const event of all.records) {
  assert.deepEqual(event.ticketTypes, [
    { name: "ファミリークラブ会員チケット", priceJpy: 9200, taxIncluded: true, notes: [] },
    { name: "一般チケット", priceJpy: 9700, taxIncluded: true, notes: [] },
  ]);
  assert.deepEqual(event.pricesJpy, [9200, 9700]);
}

for (const event of all.records.filter((item) => item.venueName !== "東京ガーデンシアター")) {
  assert.deepEqual(event.additionalFees, [
    { type: "drink", label: "ドリンク代", amountJpy: 600, required: true },
  ]);
  assert.equal(event.additionalFeesPublished, true);
}

const garden = all.records.find((item) => item.venueName === "東京ガーデンシアター");
assert.deepEqual(garden?.additionalFees, []);
assert.equal(garden?.additionalFeesPublished, true);

const limited = parseRockForYou(
  html.replace("2026-09-20", "2026-09-19").replace("2026-09-18", "2026-09-22")
    .replace('id="ticket"', ""),
  sourceUrl,
  { months: [{ year: 2026, month: 9 }] },
);
assert.deepEqual(limited.records.map((item) => item.date), [
  "2026-09-21", "2026-09-23", "2026-09-28", "2026-09-29",
]);
assert.deepEqual(limited.records[0].pricesJpy, []);
assert.deepEqual(limited.records[0].additionalFees, []);
assert.equal(limited.records[0].additionalFeesPublished, false);

const september = parseRockForYou(html, sourceUrl, {
  months: [{ year: 2026, month: 9 }],
});
assert.equal(september.records.length, 5);
assert.equal(september.records.every((item) => item.date.startsWith("2026-09-")), true);

const october = parseRockForYou(html, sourceUrl, {
  months: [{ year: 2026, month: 10 }],
});
assert.equal(october.records.length, 1);
assert.equal(october.records[0].venueName, "東京ガーデンシアター");
assert.deepEqual(october.records[0].additionalFees, []);
assert.equal(october.records[0].additionalFeesPublished, true);

const outside = parseRockForYou(html, sourceUrl, {
  months: [{ year: 2026, month: 11 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 6);
assert.deepEqual(outside.tourMonths, ["2026-09", "2026-10"]);

const missingTitle = parseRockForYou(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("ROCK FOR YOU remaining-leg source smoke: ok");
