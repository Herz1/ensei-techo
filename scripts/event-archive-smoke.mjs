import assert from "node:assert/strict";
import { mergeEventArchive } from "./event-archive-lib.mjs";
import { applyFieldApprovals } from "./event-field-model.mjs";
import { buildPublishedEvents, titleLeadArtistName } from "./event-ingest-lib.mjs";

const event = (id, date) => ({
  id,
  date,
  titleJa: id,
  eventStatus: "scheduled",
  status: "announced",
  fieldProvenance: { title: {} },
});
const merged = mergeEventArchive({
  previousArchive: [event("old", "2026-07-01"), event("back", "2026-07-02")],
  previousEvents: [event("past", "2026-12-01"), event("cancelled", "2027-01-10"), event("kept", "2027-01-11")],
  nextEvents: [event("kept", "2027-01-11"), event("back", "2027-02-01")],
  today: "2026-12-22",
});
assert.deepEqual(merged.archive.map((item) => item.id), ["old", "past"], "已过期的演出应归档，重新上线的不得重复");
assert.deepEqual(merged.archivedIds, ["past"]);
assert.deepEqual(merged.droppedUpcoming.map((item) => item.id), ["cancelled"], "未到期却消失的演出不得当作历史");
assert.equal(merged.archive[1].status, "ended");
assert.equal(merged.archive[1].eventStatus, "completed");
assert.equal("fieldProvenance" in merged.archive[1], false);
const again = mergeEventArchive({
  previousArchive: merged.archive,
  previousEvents: [event("kept", "2027-01-11")],
  nextEvents: [event("kept", "2027-01-11")],
  today: "2026-12-22",
});
assert.deepEqual(again.archive, merged.archive, "重复发布必须幂等");

// 官方页未写开场时间可以发布；未写开演时间、或开场时间只是没抓到，仍然拦下。
function candidateWith(statuses) {
  const values = {
    title: "Tour", artist: ["a"], venue: "v", eventDate: "2027-01-10",
    openTime: "17:00", startTime: "18:00",
  };
  const fields = Object.fromEntries(Object.entries(values).map(([name, value]) => {
    const availabilityStatus = statuses[name] ?? "published";
    return [name, {
      value: availabilityStatus === "published" ? value : undefined,
      availabilityStatus,
      approvalHash: `hash-${name}`,
      evidence: [],
    }];
  }));
  const candidate = {
    id: "evt", title: "Tour", artistIds: ["a"], artistNames: ["A"], venueId: "v",
    date: "2027-01-10", readyForReview: true, issues: [],
    sources: [{ sourceType: "artist_official", sourceUrl: "https://example.com/", sourceName: "x" }],
    fields,
  };
  const approvedFields = Object.fromEntries(
    Object.entries(fields)
      .filter(([, field]) => field.availabilityStatus === "published")
      .map(([name, field]) => [name, field.approvalHash]),
  );
  return applyFieldApprovals(candidate, { events: [{ id: "evt", fields: approvedFields }] }, "2026-12-22T00:00:00.000Z");
}
const noOpen = candidateWith({ openTime: "not_found_on_page" });
assert.equal(noOpen.reviewState, "approved");
const [published] = buildPublishedEvents([noOpen], "2026-12-22T00:00:00.000Z", "2026-12-22");
assert.equal(published.openTime, null);
assert.equal(published.startTime, "18:00");
assert.equal(candidateWith({ startTime: "not_found_on_page" }).reviewState, "candidate");
assert.equal(candidateWith({ openTime: "parser_failed" }).reviewState, "candidate");
assert.equal(candidateWith({ openTime: "not_checked" }).reviewState, "candidate");

// 只有标题的场馆日程：标题以库内艺人名开头且有明确分隔才采用。
const library = ["L'Arc-en-Ciel", "=LOVE", "Mrs. GREEN APPLE", "LUNA SEA", "SUPER JUNIOR", "DAY", "WEEZER"]
  .map((nameJa) => ({ nameJa, romaji: null, aliases: [] }));
for (const [title, expected] of [
  ["L'Arc-en-Ciel 35th L'Anniversary TOUR", "L'Arc-en-Ciel"],
  ["＝LOVE DOME LIVE in NAGOYA", "=LOVE"],
  ["【振替公演】3/23(火)3/24(水)Mrs. GREEN APPLE Ringo Jam Tour", "Mrs. GREEN APPLE"],
  ["「2027 SUPER JUNIOR-D&E LIVE TOUR", undefined],
  ["SUPER JUNIOR-D&E LIVE TOUR", undefined],
  ["LUNA SEA PRESENTS TRIBUTE LIVE 真矢祭", undefined],
  ["WEEZER × SUPER JUNIOR", undefined],
  ["DAYS OF LIVE 2027", undefined],
]) {
  assert.equal(titleLeadArtistName(title, library), expected, title);
}

console.log("演出归档与开场时间规则测试通过");
