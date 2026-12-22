import assert from "node:assert/strict";
import { parseKismyft2FanisSeptember } from "./parsers/kismyft2-fanis-september.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10460";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">Kis-My-Ft2 LIVE TOUR 2026 fan IS ･･････</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-08-23", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-04", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-06", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-12", "str_itemPlacePref":"広島県", "str_itemPlace":"広島グリーンアリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-12", "str_itemPlacePref":"広島県", "str_itemPlace":"広島グリーンアリーナ", "str_itemTime":\`18:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-13", "str_itemPlacePref":"広島県", "str_itemPlace":"広島グリーンアリーナ", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`18:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-20", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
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

const september = parseKismyft2FanisSeptember(html, sourceUrl, {
  months: [{ year: 2026, month: 9 }],
});
assert.equal(september.ok, true);
assert.equal(september.allRecordCount, 10);
assert.deepEqual(september.tourMonths, ["2026-09"]);
assert.equal(september.records.length, 10);
assert.deepEqual(september.records.slice(-3).map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-09-19", "朱鷺メッセ", "13:00"],
  ["2026-09-19", "朱鷺メッセ", "18:30"],
  ["2026-09-20", "朱鷺メッセ", "14:00"],
]);
assert.equal(september.records.filter((item) => item.venueName === "ららアリーナ 東京ベイ").length, 4);
assert.equal(september.records.filter((item) => item.venueName === "広島グリーンアリーナ").length, 3);
assert.equal(september.records.filter((item) => item.venueName === "朱鷺メッセ").length, 3);
assert.equal(september.records.every((item) => item.openTime === undefined), true);
assert.deepEqual(september.records[0].ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 9800, taxIncluded: true, notes: [] },
]);
assert.deepEqual(september.records[0].pricesJpy, [9800]);
assert.equal(september.records.some((item) => item.date === "2026-08-23"), false);
assert.equal(september.records.some((item) => item.date === "2026-09-26"), false);

const outside = parseKismyft2FanisSeptember(html, sourceUrl, {
  months: [{ year: 2026, month: 10 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 10);
assert.deepEqual(outside.tourMonths, ["2026-09"]);

const missingTitle = parseKismyft2FanisSeptember(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("Kis-My-Ft2 fan IS September source smoke: ok");
