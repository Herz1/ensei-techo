import assert from "node:assert/strict";
import { parseMilkShakariki } from "./parsers/milk-shakariki.mjs";

const sourceUrl = "https://sd-milk.com/pages/shakarikirevolution";
const html = `
<html><body>
  <nav><ul class="list-nagigation list-unstyled">
    <li><a href="#schedule">SCHEDULE</a></li>
    <li><a href="#ticket">TICKET</a></li>
  </ul></nav>
  <section class="section section-schedule" id="schedule">
    <h2>SCHEDULE</h2>
    <ol class="schedule-list list-unstyled">
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">09.26</span><small class="dow">(土)</small></div>
          <div class="schedule-time">OPEN&nbsp;16:00&nbsp;/&nbsp;START&nbsp;17:00</div>
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">09.27</span><small class="dow">(日)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">マリンメッセ福岡B館</span></div></div>
      </li>
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">10.24</span><small class="dow">(土)</small></div>
          <div class="schedule-time">OPEN&nbsp;16:00&nbsp;/&nbsp;START&nbsp;17:00</div>
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">10.25</span><small class="dow">(日)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">ゼビオアリーナ仙台</span></div></div>
      </li>
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">11.21</span><small class="dow">(土)</small></div>
          <div class="schedule-time">OPEN&nbsp;17:00&nbsp;/&nbsp;START&nbsp;18:00</div>
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">11.22</span><small class="dow">(日)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">ぴあアリーナMM</span></div></div>
      </li>
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">12.12</span><small class="dow">(土)</small></div>
          <div class="schedule-time">OPEN&nbsp;16:00&nbsp;/&nbsp;START&nbsp;17:00</div>
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">12.13</span><small class="dow">(日)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">Aichi&nbsp;Sky&nbsp;Expo(愛知県国際展示場)&nbsp;ホールA</span></div></div>
      </li>
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">12.25</span><small class="dow">(金)</small></div>
          <div class="schedule-time">OPEN&nbsp;16:00&nbsp;/&nbsp;START&nbsp;17:00</div>
          <div class="schedule-date"><span class="year">2026</span><span class="month-day">12.26</span><small class="dow">(土)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">大阪城ホール</span></div></div>
      </li>
      <li class="schedule-item">
        <div class="schedule-dates">
          <div class="schedule-date"><span class="year">2027</span><span class="month-day">01.15</span><small class="dow">(金)</small></div>
          <div class="schedule-time">OPEN&nbsp;17:00&nbsp;/&nbsp;START&nbsp;18:00</div>
          <div class="schedule-date"><span class="year">2027</span><span class="month-day">01.16</span><small class="dow">(土)</small></div>
          <div class="schedule-time">＜1部＞OPEN&nbsp;11:30&nbsp;/&nbsp;START&nbsp;12:30<br> ＜2部＞OPEN&nbsp;16:30&nbsp;/&nbsp;START&nbsp;17:30</div>
          <div class="schedule-date"><span class="year">2027</span><span class="month-day">01.17</span><small class="dow">(日)</small></div>
          <div class="schedule-time">OPEN&nbsp;15:00&nbsp;/&nbsp;START&nbsp;16:00</div>
        </div>
        <div class="schedule-details"><div class="schedule-venue"><span class="schedule-venue-name">横浜アリーナ</span></div></div>
      </li>
    </ol>
  </section>
  <section class="section section-ticket" id="ticket">
    <h2>TICKET</h2>
    <table class="price-table"><tbody>
      <tr> <th>指定席</th> <td><span>11,500</span><small>円&nbsp;(税込)</small></td> </tr>
      <tr> <th>ファミリー席</th> <td><span>11,500</span><small>円&nbsp;(税込)</small></td> </tr>
      <tr> <th>着席指定席</th> <td><span>11,500</span><small>円&nbsp;(税込)</small></td> </tr>
    </tbody></table>
    <p>受付期間：2026年2月11日 20:30～3月1日 23:59</p>
  </section>
  <section id="goods"><h2>GOODS</h2><p>パンフレット 2,500円(税込)</p></section>
  <h3 data-trunk8-lines="2">M!LK ARENA TOUR 2026-2027「シャカリキレボリューション」開催決定！</h3>
</body></html>`;

const all = parseMilkShakariki(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
    { year: 2027, month: 1 },
  ],
});
assert.equal(all.ok, true);
assert.equal(all.allRecordCount, 19);
assert.deepEqual(all.tourMonths, ["2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
assert.equal(all.records.length, 19);
assert.deepEqual(all.records.slice(0, 3).map((item) => [item.date, item.venueName, item.openTime, item.startTime]), [
  ["2026-09-26", "マリンメッセ福岡B館", "16:00", "17:00"],
  ["2026-09-27", "マリンメッセ福岡B館", "11:30", "12:30"],
  ["2026-09-27", "マリンメッセ福岡B館", "16:30", "17:30"],
]);
assert.deepEqual(all.records.at(-1), {
  title: "M!LK ARENA TOUR 2026-2027「シャカリキレボリューション」",
  artistNames: ["M!LK"],
  venueName: "横浜アリーナ",
  date: "2027-01-17",
  openTime: "15:00",
  startTime: "16:00",
  ticketTypes: [
    { name: "指定席", priceJpy: 11500, taxIncluded: true, notes: [] },
    { name: "ファミリー席", priceJpy: 11500, taxIncluded: true, notes: [] },
    { name: "着席指定席", priceJpy: 11500, taxIncluded: true, notes: [] },
  ],
  pricesJpy: [11500],
});
assert.equal(all.records.every((item) => item.openTime && item.startTime), true);
assert.equal(all.records.some((item) => item.startTime === "23:59"), false);
assert.equal(all.records.some((item) => item.startTime === "18:00" && item.date === undefined), false);

const defaultWindow = parseMilkShakariki(html, sourceUrl, {
  months: [
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
});
assert.equal(defaultWindow.records.length, 15);
assert.equal(defaultWindow.records.filter((item) => item.venueName === "マリンメッセ福岡B館").length, 3);
assert.equal(defaultWindow.records.filter((item) => item.venueName === "ゼビオアリーナ仙台").length, 3);
assert.equal(defaultWindow.records.filter((item) => item.venueName === "ぴあアリーナMM").length, 3);
assert.equal(defaultWindow.records.filter((item) => item.venueName === "Aichi Sky Expo(愛知県国際展示場) ホールA").length, 3);
assert.equal(defaultWindow.records.filter((item) => item.venueName === "大阪城ホール").length, 3);

const january = parseMilkShakariki(html, sourceUrl, {
  months: [{ year: 2027, month: 1 }],
});
assert.equal(january.records.length, 4);
assert.equal(january.records.every((item) => item.venueName === "横浜アリーナ"), true);

const outside = parseMilkShakariki(html, sourceUrl, {
  months: [{ year: 2027, month: 2 }],
});
assert.equal(outside.ok, true);
assert.deepEqual(outside.records, []);
assert.equal(outside.allRecordCount, 19);
assert.deepEqual(outside.tourMonths, ["2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);

const missingTitle = parseMilkShakariki(html.replace(/<h3.*?<\/h3>/u, ""), sourceUrl);
assert.equal(missingTitle.ok, false);
assert.deepEqual(missingTitle.records, []);

const changed = parseMilkShakariki(
  html.replace("横浜アリーナ", "新会場&nbsp;ホール").replace('class="price-table"', ""),
  sourceUrl,
  { months: [{ year: 2027, month: 1 }] },
);
assert.equal(changed.records.length, 4);
assert.equal(changed.records[0].venueName, "新会場 ホール");
assert.deepEqual(changed.records[0].ticketTypes, []);
assert.deepEqual(changed.records[0].pricesJpy, []);

const partial = parseMilkShakariki(
  html.replace("09.26", "09.31").replace("11:30", "25:30"),
  sourceUrl,
  { months: [{ year: 2026, month: 9 }] },
);
assert.deepEqual(partial.records.map(({ date, startTime }) => [date, startTime]), [
  ["2026-09-27", "17:30"],
]);

console.log("M!LK Shakariki source smoke: ok");
