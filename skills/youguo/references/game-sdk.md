# 进度和个人成绩

| 新的静态拼图委托         | 参数         | 需要验证                              |
| ------------------------ | ------------ | ------------------------------------- |
| 通关后续玩               | `--sdk save` | 下一关、奖励不重发，不上报分数        |
| 只记最高分               | `--sdk best` | 重开第 1 关，保留最佳成绩，不读写进度 |
| 两者都要                 | `--sdk both` | 两组断言分别成立                      |
| 无需保存、仅显示本局得分 | `--sdk none` | 不读写进度或成绩                      |

以上参数用于 `youguo init --template static`。模板省略时默认两项都有，因此按委托显式选择。[游戏内广告](game-ads.md)单独使用 `--ads`，与存档和成绩互不依赖。已有项目先读清单、原实现和已发布约定，不因用户未重复提及而删除能力。最近玩过属于游玩记录。排行榜、成就、账号身份与平台奖励尚未开放。

- `youguo.json` 的 `sdk` 只声明所选项。例如 `{"version":1,"save":{"schemaVersion":1},"personalBest":true}`。不用时删去整个字段。固定版 `youguo-sdk.js` 进入运行包，类型文件留在源码。CLI 自带已核对的客户端，显式导入的客户端优先。非模板项目可用 `youguo sdk --dir client` 导出到新目录，核对来源和摘要。
- 游戏只使用 `window.YouguoSDK`。对存档和分数检查每个结果的 `ok`。`storage.get("progress")` 成功才有 `value` 和 `revision`。`null` 为空档，读失败不能当成空档。校验格式和语义，再以 `storage.set("progress", value, {ifRevision: revision})` 串行写入。对象含正安全整数 `schemaVersion`，嵌套最多 64 层，紧凑 UTF-8 JSON 至多 64 KiB。超时、冲突、未知格式都要保留原档，读档迟到且玩家已操作时给出选择。重试前回读，不重复发奖。
- `score.getBest()` 区分 `null` 和零分。`score.submit(points)` 接受 0～2147483647 的整数，显示宿主确认的 `best`，低分不能覆盖高分。只在实际结算时调用。写分与写档独立处理。
- 仅在成功后按 `scope` 标注 `device` 本机、`account` 账号、`preview` 隔离模拟。新窗口直链、无存储、断网仍可游玩，失败明确显示未保存。CLI 模拟的 device 也不能当成玩家站实测。
- 改版用 `youguo test --env staging --baseline "$VERIFIED_LIVE_ZIP"`，由同一模拟身份验证旧包、候选包、旧包的往返。旧 ZIP 放在工程外，核对生效版本摘要。缺包标记未核实，禁止把候选包充作旧包。已知丢档、串档、分数倒退或虚报保存时停止投稿。
