/**
 * 过期演出归档。正式库（events.json）每次发布都由已批准候选整体生成；
 * 用户的本地计划、远征和关注历史仍引用旧演出 ID，因此演出日已过的记录要留档。
 * 归档只保留页面需要的内容和核验摘要，不再携带逐字段证据明细。
 */
export function toArchivedEvent(event) {
  const rest = { ...event };
  delete rest.fieldProvenance;
  return { ...rest, eventStatus: "completed", status: "ended" };
}

/**
 * @returns {{ archive: object[], archivedIds: string[], droppedUpcoming: object[] }}
 * droppedUpcoming：演出日未到、但本次已批准库里不再存在的记录。它们可能是取消、
 * 改期或来源暂时失效，不归档，由发布者核对。
 */
export function mergeEventArchive({ previousArchive, previousEvents, nextEvents, today }) {
  const nextIds = new Set(nextEvents.map((event) => event.id));
  const byId = new Map(
    previousArchive
      .filter((event) => !nextIds.has(event.id))
      .map((event) => [event.id, event]),
  );
  const archivedIds = [];
  const droppedUpcoming = [];
  for (const event of previousEvents) {
    if (nextIds.has(event.id)) continue;
    if (event.date < today) {
      if (!byId.has(event.id)) archivedIds.push(event.id);
      byId.set(event.id, toArchivedEvent(event));
    } else {
      droppedUpcoming.push(event);
    }
  }
  const archive = [...byId.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
  return { archive, archivedIds, droppedUpcoming };
}
