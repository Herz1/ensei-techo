import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { latestPendingRegistry } from "./adapters/pending-source-registry.mjs";

// 每轮新来源登记在 pending-sources-r<N>.mjs，并在上一轮基础上追加。
// 这里检查整条链，不写死轮次，新增一轮时不需要改测试。
const adapterDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "adapters");
const rounds = (await readdir(adapterDir))
  .map((name) => Number(name.match(/^pending-sources-r(\d+)\.mjs$/u)?.[1]))
  .filter(Number.isInteger)
  .sort((a, b) => a - b);
const latest = await latestPendingRegistry();
assert.equal(latest?.round, rounds.at(-1), "必须选中轮次最大的登记表");
assert.equal(latest.filename, `pending-sources-r${latest.round}.mjs`);

for (const [index, round] of rounds.entries()) {
  const text = await readFile(path.join(adapterDir, `pending-sources-r${round}.mjs`), "utf8");
  assert.ok(
    text.includes(`export function createPendingSourceAdaptersR${round}(`) ||
      text.includes(`export async function createPendingSourceAdaptersR${round}(`),
    `r${round} 缺少对应的导出`,
  );
  if (index > 0) {
    assert.ok(
      text.includes(`pending-sources-r${rounds[index - 1]}.mjs`),
      `r${round} 没有接上 r${rounds[index - 1]}，之前的来源会丢失`,
    );
  }
}

console.log(`Pending source registry discovery smoke: ok（${rounds.length} 轮，最新 r${latest.round}）`);
