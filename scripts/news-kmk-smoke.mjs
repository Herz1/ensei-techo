import assert from "node:assert/strict";
import { parseNewsKmk } from "./parsers/news-kmk.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10507";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">NEWS LIVE TOUR 2026 /// KMK</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-08-01", "str_itemPlacePref":"北海道", "str_itemPlace":"北海道立総合体育センター（北海きたえーる）", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-02", "str_itemPlacePref":"北海道", "str_itemPlace":"北海道立総合体育センター（北海きたえーる）", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-11", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-12", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-28", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-29", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-30", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-06", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-11", "str_itemPlacePref":"東京都", "str_itemPlace":"有明アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-12", "str_itemPlacePref":"東京都", "str_itemPlace":"有明アリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-13", "str_itemPlacePref":"東京都", "str_itemPlace":"有明アリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-06", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-07", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-08", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-17", "str_itemPlacePref":"広島県", "str_itemPlace":"広島グリーンアリーナ", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-18", "str_itemPlacePref":"広島県", "str_itemPlace":"広島グリーンアリーナ", "str_itemTime":\`16:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-27", "str_itemPlacePref":"兵庫県", "str_itemPlace":"GLION ARENA KOBE", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-28", "str_itemPlacePref":"兵庫県", "str_itemPlace":"GLION ARENA KOBE", "str_itemTime":\`17:00\`, "str_itemPrice":\`\`},
];
</script>
      <div class="article" id="live_info_item_html"></div>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="ticket">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">TICKET</span></h2>
    <div class="p-cs_ticket__block --">
      <p><strong>ファミリークラブ会員チケット</strong><br />
        10,300円(税込)</p>
    </div>
    <div class="p-cs_ticket__block --">
      <p><strong>一般チケット(プレイガイド)</strong><br />
        10,800円(税込)</p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseNewsKmk(html, sourceUrl, {
  months: [
    { year: 2026, month: 8 },
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 19);
assert.deepEqual(all.tourMonths, ["2026-08", "2026-09", "2026-10"]);
assert.equal(all.records.length, 19);
assert.deepEqual(all.records.slice(0, 2).map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-08-01", "北海きたえーる", "17:00"],
  ["2026-08-02", "北海きたえーる", "16:00"],
]);
assert.equal(all.records[4].venueName, "静岡エコパアリーナ");
assert.equal(all.records[7].venueName, "宮城セキスイハイムスーパーアリーナ");
assert.equal(all.records.every((item) => item.openTime === undefined), true);
assert.deepEqual(all.records[0].ticketTypes.map((item) => [item.name, item.priceJpy]), [
  ["ファミリークラブ会員チケット", 10300],
  ["一般チケット", 10800],
]);
assert.deepEqual(all.records[0].pricesJpy, [10300, 10800]);
assert.equal(all.records.some((item) => item.startTime === "10:00"), false);

const future = parseNewsKmk(html, sourceUrl, {
  months: [{ year: 2026, month: 10 }],
});
assert.equal(future.records.length, 7);
assert.deepEqual(future.records.map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-10-06", "横浜アリーナ", "18:00"],
  ["2026-10-07", "横浜アリーナ", "18:00"],
  ["2026-10-08", "横浜アリーナ", "18:00"],
  ["2026-10-17", "広島グリーンアリーナ", "17:00"],
  ["2026-10-18", "広島グリーンアリーナ", "16:00"],
  ["2026-10-27", "GLION ARENA KOBE", "17:00"],
  ["2026-10-28", "GLION ARENA KOBE", "17:00"],
]);

const outside = parseNewsKmk(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 19);

const missingTitle = parseNewsKmk(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("NEWS KMK source smoke: ok");
