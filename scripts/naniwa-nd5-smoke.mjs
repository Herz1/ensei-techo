import assert from "node:assert/strict";
import { parseNaniwaNd5 } from "./parsers/naniwa-nd5.mjs";

const sourceUrl = "https://starto.jp/s/p/live/10489";
const html = `
<html><body>
  <h1 class="p-cs_detail__ttl"><span class="c-subhead-1">なにわ男子 LIVE TOUR 2026 「ND⁵」</span></h1>
  <ul class="p-cs_detail__tab">
    <li data-tab-target="schedule"><span class="p-cs_detail__tab-txt">SCHEDULE</span></li>
    <li data-tab-target="ticket"><span class="p-cs_detail__tab-txt">TICKET</span></li>
  </ul>
  <div class="p-cs_cont js-tab-cont" id="schedule">
    <h2 class="p-cs_cont__ttl"><span class="c-subhead-1">SCHEDULE</span></h2>
    <div class="p-cs_cont__article">
<script>
const live_info_item = [
  {"str_itemDate":"2026-07-11", "str_itemPlacePref":"北海道", "str_itemPlace":"北海道立総合体育センター（北海きたえーる）", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-11", "str_itemPlacePref":"北海道", "str_itemPlace":"北海道立総合体育センター（北海きたえーる）", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-12", "str_itemPlacePref":"北海道", "str_itemPlace":"北海道立総合体育センター（北海きたえーる）", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-18", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-18", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-19", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-19", "str_itemPlacePref":"福岡県", "str_itemPlace":"マリンメッセ福岡A館", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-28", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-29", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-07-29", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-05", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-05", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-06", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-06", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-07", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-07", "str_itemPlacePref":"神奈川県", "str_itemPlace":"横浜アリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-15", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-15", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-16", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-16", "str_itemPlacePref":"宮城県", "str_itemPlace":"セキスイハイムスーパーアリーナ", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-25", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール</span>", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-26", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール</span>", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-08-26", "str_itemPlacePref":"大阪府", "str_itemPlace":"大阪城ホール</span>", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-05", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-06", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-06", "str_itemPlacePref":"新潟県", "str_itemPlace":"朱鷺メッセ 新潟コンベンションセンター", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"香川県", "str_itemPlace":"あなぶきアリーナ香川", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-19", "str_itemPlacePref":"香川県", "str_itemPlace":"あなぶきアリーナ香川", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-20", "str_itemPlacePref":"香川県", "str_itemPlace":"あなぶきアリーナ香川", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-20", "str_itemPlacePref":"香川県", "str_itemPlace":"あなぶきアリーナ香川", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-09-21", "str_itemPlacePref":"香川県", "str_itemPlace":"あなぶきアリーナ香川", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-10", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`13:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-10", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-11", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-11", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-12", "str_itemPlacePref":"静岡県", "str_itemPlace":"エコパアリーナ", "str_itemTime":\`14:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-24", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-24", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-25", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`12:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-25", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`17:30\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-26", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-27", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`13:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-27", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`18:00\`, "str_itemPrice":\`\`},
  {"str_itemDate":"2026-10-28", "str_itemPlacePref":"千葉県", "str_itemPlace":"ららアリーナ 東京ベイ", "str_itemTime":\`15:00\`, "str_itemPrice":\`\`},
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
    <div class="p-cs_ticket__block --">
      <p><strong>一般チケット(プレイガイド)</strong><br />
        10,300円(税込)</p>
    </div>
  </div>
  <div class="p-cs_cont js-tab-cont" id="goods">
    <h2>GOODS</h2>
    <p>パンフレット 2,500円(税込)<br/>2026.09.19(土) 10:00-18:00</p>
  </div>
</body></html>`;

const all = parseNaniwaNd5(html, sourceUrl, {
  months: [
    { year: 2026, month: 7 },
    { year: 2026, month: 8 },
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 45);
assert.deepEqual(all.tourMonths, ["2026-07", "2026-08", "2026-09", "2026-10"]);
assert.equal(all.records.length, 45);

const osaka = all.records.filter((item) => item.venueName === "大阪城ホール");
assert.deepEqual(osaka.map((item) => [item.date, item.startTime]), [
  ["2026-07-28", "18:00"],
  ["2026-07-29", "13:30"],
  ["2026-07-29", "18:00"],
  ["2026-08-25", "18:00"],
  ["2026-08-26", "13:30"],
  ["2026-08-26", "18:00"],
]);

const miyagi = all.records.find((item) => item.date === "2026-08-15");
assert.equal(miyagi?.venueName, "宮城セキスイハイムスーパーアリーナ");
const niigata = all.records.find((item) => item.date === "2026-09-05");
assert.equal(niigata?.venueName, "朱鷺メッセ");
const shizuoka = all.records.find((item) => item.date === "2026-10-10");
assert.equal(shizuoka?.venueName, "静岡エコパアリーナ");
assert.equal(all.records.every((item) => item.openTime === undefined), true);
assert.deepEqual(all.records[0].ticketTypes, [
  { name: "ファミリークラブ会員チケット", priceJpy: 9800, taxIncluded: true, notes: [] },
  { name: "一般チケット", priceJpy: 10300, taxIncluded: true, notes: [] },
]);
assert.deepEqual(all.records[0].pricesJpy, [9800, 10300]);
assert.equal(all.records.some((item) => item.date === "2026-08-30"), false);

const october = parseNaniwaNd5(html, sourceUrl, {
  months: [{ year: 2026, month: 10 }],
});
assert.equal(october.records.length, 13);
assert.deepEqual(october.records.slice(0, 5).map((item) => [item.date, item.venueName, item.startTime]), [
  ["2026-10-10", "静岡エコパアリーナ", "13:30"],
  ["2026-10-10", "静岡エコパアリーナ", "18:00"],
  ["2026-10-11", "静岡エコパアリーナ", "13:00"],
  ["2026-10-11", "静岡エコパアリーナ", "17:30"],
  ["2026-10-12", "静岡エコパアリーナ", "14:00"],
]);
assert.equal(october.records.filter((item) => item.venueName === "ららアリーナ 東京ベイ").length, 8);

const septemberOctober = parseNaniwaNd5(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
  ],
});
assert.equal(septemberOctober.records.length, 22);

const outside = parseNaniwaNd5(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 45);
assert.deepEqual(outside.tourMonths, ["2026-07", "2026-08", "2026-09", "2026-10"]);

const missingTitle = parseNaniwaNd5(html.replace(/<h1.*?<\/h1>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

console.log("なにわ男子 ND5 source smoke: ok");
