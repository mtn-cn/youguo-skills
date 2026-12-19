# 游果 Agent 快速上手

准备好 [Node.js](https://nodejs.org/zh-cn/download) 22.12+（含 npm）、[Chrome](https://www.google.com/chrome/) 和常用的 AI 编程工具。无需 GitHub 账号或 pnpm。

## 安装游果

在 macOS 终端或 Windows PowerShell 中逐行运行。第二行以 Codex 为例，使用 Claude Code 时把 `codex` 换成 `claude`，使用 OpenCode 时换成 `opencode`。

```sh
npm install -g youguo
youguo skill --install --host codex
```

看到 `"status": "installed"` 就安装好了。若 PowerShell 提示禁止运行脚本，请将命令开头的 `npm` 和 `youguo` 分别改为 `npm.cmd` 和 `youguo.cmd`。

## 第一次试玩

重启 AI 工具，打开一个空文件夹，在新会话里发送下面这句话。

> 请使用游果（youguo）技能做一款竖屏花园拼图，支持续关。测试手机和桌面视口后，给我本地试玩入口，暂不投稿。

## 投稿站点

本地试玩无需密钥。使用 CLI 0.5.0 时，同时配置 `YOUGUO_API_URL` 与该站点的 `YOUGUO_API_KEY`，或沿用已保存的登录。用 `youguo whoami` 核对站点与开发者，再委托 Agent 预检或投稿。不要将密钥发送给 AI。

## 主封面

横屏和竖屏游戏的主封面都优先使用 **800 × 1200** 的静态 WebP。横屏游戏可沿用 1280 × 720 横图。方形封面为 1000 × 1000，可选。封面比例不影响游戏启动方向。

生成主封面时，默认把游戏名设计进画面，字形和配色呼应玩法。方形封面突出角色或道具，默认不加游戏名。 [查看封面规范](skills/youguo/references/orientation-and-covers.md)

[游果 CLI](https://www.npmjs.com/package/youguo) · [游果技能](https://skills.sh/mtn-cn/youguo-skills/youguo) · [技能说明](skills/youguo/SKILL.md)
