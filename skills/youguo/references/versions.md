# 查询与改版

只查进度用 `youguo status 42 --version 3`，省略版本查当前，ID 也可换成 slug。按需要用 `youguo versions 42` 区分最新、取材、生效版本，检查待审、暂停、驳回理由和源码是否可用。先核对当前登录的站点和账号，示例的 ID 和基准必须替换成已核实的值。用户需要预览时，提供回执里的 `previewCommand`。仅在用户要求打开且本机有图形界面时加 `--open-preview`，关闭窗口后回读。禁止转发签名链接。

## 只改简介或封面

重新设计封面时按[封面设计](orientation-and-covers.md)区分必填方形主封面和选填竖版封面。只改游戏名时，若竖版图仍显示旧名，提醒用户，保留原图。

从不含其他检出记录的目录操作。核实当前最新基准和可复用文件 ID。只换主封面示例

```sh
youguo update --game-id 42 --base 3 --metadata-only --square-cover cover-square.webp --change-log '仅换主封面' --dry-run
```

只传委托指定的 `--name`、`--blurb`、`--cover`、`--square-cover`、`--remove-cover`、`--cover-video` 或 `--remove-video`。方形主封面不可删除，`--remove-cover` 仅移除选填的竖版图。可选视频须为 5–15 秒。仅换视频使用 `--cover-video preview.mp4`，未指定时保留现有视频。复用原运行包、源码、有效报告与截图，不检出、不重测、不换游戏。核对预检只有预期变更，沿用源码仍需 `source:write`。缺材料时说明缺口，不拿相似游戏的文件代替。

## 接手或历史修复

1. 从空目录 `youguo checkout 42 --version 1 --dir repair`。默认最新，`--published` 取生效版本。指定版本无源码、无权限、已清理时停止取材，不换版。只有读取委托时不进行后续修改或写入。
2. `cd repair` 后保留 `.youguo/checkout.json`。取材版本说明源码来自哪里，基准始终是检出时最新版本。核实游戏 ID、slug、开发者和环境，比较最新可编辑资料，避免旧源码覆盖后改的简介和封面。若合并后的主方向、自适应、操作方式或支持端与被测工程不同，先同步工程后重测。换包涉及续玩和最高分时，核对生效包基线，不凭移交的旧报告承诺兼容。记录明确要求、体验目标、暂定参数及保留项，按[开发](development.md)安全重建，复现问题再改。第二位 Agent 使用自己的授权和新目录。
3. 只有驳回已确认时才按原原因修复并追加版本。核实保留的玩法、旧档、最高分及免费路径，按[验收](verification.md)复测。用 `youguo update --change-log '修正关卡提示，保留进度' --dry-run`。检出时已有目标、基准和取材版本，无需手写覆盖。`validate` 检查工程，可能按新游展示新增字段和上传计划。更新差异与文件复用以 `update --dry-run` 为准。
4. 若发现他人待审、历史 PAUSED 或基准变化，停止写入。保留本地改动，重新检出后合并、复验、刷新预检。不得改成新游或强行覆盖。按[投稿](submission.md)判断是否继续。
