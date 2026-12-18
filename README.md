# 游果游戏开发技能

用自然语言让 Codex、Claude Code 或 OpenCode 创建、修改和验收游果网页游戏。这个仓库只包含游果技能及配套参考资料。[游果 CLI](https://www.npmjs.com/package/youguo) 提供游戏模板、SDK 和浏览器测试工具。

## 安装到 Codex

准备 Node.js 22.12 或更高版本、Google Chrome，并登录 Codex。先查看 [npm 包信息](https://www.npmjs.com/package/youguo)，确认维护者包含 `bobbychan` 且版本为 0.4.x 后再执行以下命令。如暂时查不到该包，请先跳过第一行，只安装技能，等 CLI 可用后再创建游戏。

```sh
npm install -g youguo
npx skills add mtn-cn/youguo-skills --skill youguo -g -a codex
youguo skill --host codex
```

若未安装 Git 或无法访问 GitHub，将第二行换成 `youguo skill --install --host codex`，直接使用 CLI 随附的技能。两种方式任选一种。Windows PowerShell 如果限制脚本执行，可使用 `npm.cmd`、`npx.cmd` 和 `youguo.cmd`。

确认 `youguo --version` 显示 0.4.x，技能状态为 `installed`。完全退出并重新打开 Codex，打开一个新的空文件夹，在新会话里发送下面这句话。

> $youguo 做一款竖屏花园拼图，用静态模板，通关后可以续玩。请用手机和桌面视口测试，给我本地试玩入口，暂不投稿。

本地开发和试玩无需游果密钥。只有在获得授权后才投稿。请勿将密钥放进聊天记录、游戏工程或公开仓库。

## 其他助手与更新

通过 [skills CLI](https://skills.sh/docs/cli) 安装时，可将 `-a codex` 换成 `-a claude-code` 或 `-a opencode`。通过游果 CLI 安装时可选 `--host claude` 或 `--host opencode`。

用 `npm update -g youguo` 更新 CLI。随附的技能链接指向已安装的 CLI。从 skills CLI 安装的技能请通过原渠道更新。可以在安装前阅读 [技能说明](skills/youguo/SKILL.md)。
