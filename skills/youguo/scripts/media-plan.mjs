// 每项示例 {"file":"missing","remote":"unknown","canQuery":true,"taskId":"a"}
// file = valid | missing | corrupt（先解码并校验摘要）；remote = unknown | pending | ready | failed
// 仅原工具明确支持时提供 idempotent、withinWindow、requestId、originalRequestId、digest 与 originalDigest。
// replayed 表示已重放过，retryAuthorized 表示已确认失败且允许另付费重试。
import { readFileSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
function action(item) {
  if (item.file === "valid") return "reuse";
  if (item.required === false && item.used === false) return "skip";
  if (!["missing", "corrupt"].includes(item.file)) return "verify";
  if (item.remote === "ready") return "retrieve";
  if (item.remote === "pending") return "wait";
  if (item.remote === "failed")
    return item.retryAuthorized === true ? "retry-failed" : "stop";
  if (item.remote !== "unknown") return "stop";
  if (item.canQuery === true && item.taskId) return "query";
  if (
    item.idempotent === true &&
    item.withinWindow === true &&
    typeof item.requestId === "string" &&
    item.requestId.trim() &&
    item.requestId === item.originalRequestId &&
    item.replayed === false &&
    /^[a-f0-9]{64}$/.test(item.digest) &&
    item.digest === item.originalDigest
  )
    return "replay-original";
  return "unknown";
}
export function plan(items) {
  if (
    !Array.isArray(items) ||
    !items.every((i) => i && typeof i === "object" && !Array.isArray(i))
  )
    throw Error("invalid");
  return items.map((item, index) => ({ index, action: action(item) }));
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href
) {
  try {
    console.log(JSON.stringify(plan(JSON.parse(readFileSync(0, "utf8")))));
  } catch {
    console.error("请传入状态数组，未执行任何素材请求");
    process.exitCode = 1;
  }
}
