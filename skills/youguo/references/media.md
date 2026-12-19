# 素材与中断

先确认生成范围、费用限制、原工具、可复用的文件和分发权。选用的图片要解码并在实际场景中复验。生成封面前先读[尺寸、构图与标题设计](orientation-and-covers.md)。`SOURCE.md` 说明来源、授权、用途及修改。可用 `.youguo/artifacts/evidence.json` 中的 members 构造 `provenance.json`，每个运行文件记录 name、sha256、source。rights 默认 unknown，证据齐全时才可填 clear。

## 恢复原任务

将项目、目标文件、原参数摘要、原请求标识、任务 ID 和结果摘要保存在工作区私有的 `.youguo/media/`，在发起操作前先记录。与投稿的请求和幂等键分开。禁止存密钥、私有下载地址或把恢复记录写进两个 ZIP 和报告。CLI 验收或预检不会发起生成。

使用原服务和同一授权。先校验已有文件。成功只取回缺失项，进行中继续查询。丢失响应且查不到任务时，仅当原服务明确保证幂等，参数与请求标识一致且仍在有效期内，才可重放原请求。无保证则保留未知，不换新标识重试。已确认失败时按费用授权只补失败项。损坏、未知或缺失的必需素材阻断投稿，未使用的可选项不阻断其他工作。

可用随附的 [恢复决策脚本](../scripts/media-plan.mjs) 逐项核对下一步。运行 `node <技能目录>/scripts/media-plan.mjs < 本机状态.json`。输入状态数组。`file` 表示已验真的文件状态，`remote` 表示服务端状态。原始 `originalRequestId` 与 `originalDigest` 从发起前的记录读取，`requestId` 和 `digest` 来自拟重放的请求与参数 SHA-256。两者分别相同、`idempotent` 和 `withinWindow` 为真、`replayed` 为假且无可查询任务时才建议重放。执行前先记为已重放。仅输出序号与动作，不联网。由 Agent 用原服务执行、更新状态并复核，不能把脚本返回值当成生成结果。
