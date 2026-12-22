import assert from "node:assert/strict";
import { parseAbczLove } from "./parsers/abcz-love.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10565";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">A.B.C-Z Concert Tour 2026 The Way of L.O.V-E</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-10-14", "str_itemPlacePref":"大阪府", "str_itemPlace":"オリックス劇場", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-15", "str_itemPlacePref":"大阪府", "str_itemPlace":"オリックス劇場", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-15", "str_itemPlacePref":"大阪府", "str_itemPlace":"オリックス劇場", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-19", "str_itemPlacePref":"愛知県", "str_itemPlace":"刈谷市総合文化センター 大ホール", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-20", "str_itemPlacePref":"愛知県", "str_itemPlace":"刈谷市総合文化センター 大ホール", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-20", "str_itemPlacePref":"愛知県", "str_itemPlace":"刈谷市総合文化センター 大ホール", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-31", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ガーデンシアター", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-01", "str_itemPlacePref":"東京都", "str_itemPlace":"東京ガーデンシアター", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-11-24", "str_itemPlacePref":"福岡県", "str_itemPlace":"福岡サンパレス", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        9,800円(税込)</p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseAbczLove(html, sourceUrl, {
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 9);
assert.deepEqual(all.tourMonths, ["2026-10", "2026-11"]);
assert.equal(all.records.length, 9);
assert.deepEqual(all.records.slice(0, 3).map((item) => [
  item.date,
  item.venueName,
  item.startTime,
]), [
  ["2026-10-14", "オリックス劇場", "18:00"],
  ["2026-10-15", "オリックス劇場", "13:00"],
  ["2026-10-15", "オリックス劇場", "18:00"],
]);
assert.deepEqual(all.records.slice(3, 6).map((item) => [
  item.date,
  item.venueName,
  item.startTime,
]), [
  ["2026-10-19", "刈谷市総合文化センター 大ホール", "18:00"],
  ["2026-10-20", "刈谷市総合文化センター 大ホール", "13:00"],
  ["2026-10-20", "刈谷市総合文化センター 大ホール", "18:00"],
]);
assert.equal(all.records.every((item) => item.openTime === undefined), true);
assert.deepEqual(all.records[0].ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 9800, taxIncluded: true, notes: [] },
]);
assert.deepEqual(all.records[0].pricesJpy, [9800]);
assert.equal(all.records.some((item) => item.date === "2026-09-14"), false);
assert.equal(all.records.some((item) => item.date === "2026-11-30"), false);

const november = parseAbczLove(html, sourceUrl, {
  months: [{ year: 2026, month: 11 }],
});
assert.deepEqual(november.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-11-01", "東京ガーデンシアター", "17:00"],
  ["2026-11-24", "福岡サンパレス", "18:00"],
]);

const outside = parseAbczLove(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 9);

const missingTitle = parseAbczLove(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("A.B.C-Z The Way of L.O.V-E source smoke: ok");
