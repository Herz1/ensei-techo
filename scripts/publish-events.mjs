import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeEventArchive } from "./event-archive-lib.mjs";
import { buildPublishedEvents } from "./event-ingest-lib.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const dataDir = path.join(projectDir, "src", "data");
const approvedPath = path.join(dataDir, "ingest", "approved.json");
const eventsPath = path.join(dataDir, "events.json");
const archivePath = path.join(dataDir, "events-archive.json");

async function readJsonArray(filename) {
  try {
    return JSON.parse(await readFile(filename, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

function todayJst() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

async function main() {
  const approved = JSON.parse(await readFile(approvedPath, "utf8"));
  if (!Array.isArray(approved) || approved.length === 0) {
    throw new Error("没有已批准记录；拒绝用空候选覆盖正式演出库");
  }

  const generatedAt = new Date().toISOString();
  const today = todayJst();
  const events = buildPublishedEvents(approved, generatedAt, today);
  const { archive, archivedIds, droppedUpcoming } = mergeEventArchive({
    previousArchive: await readJsonArray(archivePath),
    previousEvents: await readJsonArray(eventsPath),
    nextEvents: events,
    today,
  });
  await writeFile(archivePath, `${JSON.stringify(archive, null, 2)}\n`, "utf8");
  await writeFile(eventsPath, `${JSON.stringify(events, null, 2)}\n`, "utf8");
  console.log(`正式演出库已发布：${events.length} 条，全部带官方来源与证据哈希`);
  console.log(`历史演出归档：新增 ${archivedIds.length} 条，共 ${archive.length} 条`);
  if (droppedUpcoming.length > 0) {
    console.warn(`注意：${droppedUpcoming.length} 场未到期演出不在本次已批准库中，已从正式库移除，请核对是否取消、改期或来源失效：`);
    for (const event of droppedUpcoming) {
      console.warn(`- ${event.date} ${event.titleJa}（${event.id}）`);
    }
  }
}

main().catch((error) => {
  console.error(`发布失败：${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
