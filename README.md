# 游果游戏开发技能

用自然语言创建、修改和试玩网页游戏。**Claude Code、Codex、OpenCode 任选一个即可**。本仓库提供 [游果技能](skills/youguo/SKILL.md)，[游果 CLI](https://www.npmjs.com/package/youguo) 提供模板、SDK 和浏览器验收工具。

| 选择一款工具                | 启动命令   | 在 AI 对话里调用游果             |
| --------------------------- | ---------- | -------------------------------- |
| [Claude Code](#claude-code) | `claude`   | 输入 `/youguo`，空格后写需求     |
| [Codex](#codex)             | `codex`    | 输入 `$youguo`，空格后写需求     |
| [OpenCode](#opencode)       | `opencode` | 请它加载 `youguo` 技能，再写需求 |

已经装好其中一款的同学，跳过该工具的安装命令，继续安装游果 CLI 和对应技能。入门流程无需 GitHub 账号或 pnpm。

## 先准备电脑

1. 安装 [Node.js](https://nodejs.org/zh-cn/download) 22.12 或更高版本（含 npm，建议选当前 LTS），以及 [Google Chrome](https://www.google.com/chrome/)。准备所选 AI 工具能使用的账号或模型服务。
2. macOS 按 Command + 空格，搜索「终端」。Windows 从开始菜单打开 PowerShell。下文代码块里的命令在终端逐行运行。若 PowerShell 提示禁止运行脚本，将 npm 安装的命令写成 `npm.cmd`、`npx.cmd`、`youguo.cmd`、`claude.cmd` 或 `codex.cmd`。
3. 检查环境并全局安装游果。确认 `node -v` 不低于 v22.12.0，`youguo --version` 显示 0.4.x。当前游果 npm 包维护者为 `bobbychan`。

```sh
node -v
npm -v
npm install -g youguo
youguo --version
```

请新建一个空文件夹作为游戏工作区，并在里面打开终端。也可在个人目录下逐行运行以下两条命令。若已有同名文件夹，请另取一个新名字。

```sh
mkdir youguo-games
cd youguo-games
```

## Claude Code

**安装工具。** macOS 和 Windows 均可用 npm。已有 `claude` 命令时只需检查版本。Windows 如需 Bash 功能，可另装 [Git for Windows](https://git-scm.com/downloads/win)。

```sh
npm install -g @anthropic-ai/claude-code@latest
claude --version
```

**安装游果技能并启动。** 已通过 skills.sh 安装技能的同学可跳过第一行。检查结果应包含 `"status": "installed"`。

```sh
youguo skill --install --host claude
youguo skill --host claude
claude
```

首次打开时按提示使用支持 Claude Code 的 Claude 订阅或 Console 账号在浏览器完成登录，返回终端。确认当前目录是自己创建的游戏文件夹。在 Claude Code 的对话框输入下面这句话。

> /youguo 用静态模板做一款竖屏花园拼图，通关后可以续玩。请测试手机和桌面视口，给我本地试玩入口，暂不投稿。

[官方安装说明](https://code.claude.com/docs/en/setup) · [登录说明](https://code.claude.com/docs/en/quickstart) · [技能用法](https://code.claude.com/docs/en/skills)

## Codex

**安装工具。** macOS 和 Windows 均可用 npm 安装 Codex CLI。若已使用桌面端的 Codex，可跳过这两行。

```sh
npm install -g @openai/codex
codex --version
```

**安装游果技能并启动。** 已通过 skills.sh 安装技能的同学可跳过第一行。检查结果应包含 `"status": "installed"`。

```sh
youguo skill --install --host codex
youguo skill --host codex
codex
```

首次启动 CLI 时选择 **Sign in with ChatGPT**，在浏览器授权后返回终端。桌面端用户只执行前两行，然后完全退出并重开应用，选择 Codex 和新建的空文件夹。CLI 可输入 `/skills` 查找技能。在 Codex 新会话中输入下面这句话。

> $youguo 用静态模板做一款竖屏花园拼图，通关后可以续玩。请测试手机和桌面视口，给我本地试玩入口，暂不投稿。

[官方安装与登录](https://developers.openai.com/codex/cli/) · [桌面端入门](https://developers.openai.com/codex/quickstart/) · [技能用法](https://developers.openai.com/codex/skills/)

## OpenCode

**安装工具。** 以下用 OpenCode 2 的终端版。

- **macOS** 在终端执行 `npm install -g @opencode/cli`。
- **Windows** 打开 [OpenCode 官方下载说明](https://opencode.ai/docs/)，在 CLI 区域选择 Windows x64 或 ARM64 对应的 ZIP。可在「设置 → 系统 → 系统信息」查看系统类型。解压到固定目录，在「编辑账户的环境变量 → 用户变量 → Path → 编辑 → 新建」中加入包含 `opencode.exe` 的文件夹路径。保存后重新打开 PowerShell，进入游戏工作区。

```sh
opencode --version
```

**安装游果技能并启动。** 下面按游果自带的技能安装。若已用 skills.sh 安装，改用本文末尾的检查命令，随后直接运行 `opencode`。

```sh
youguo skill --install --host opencode
youguo skill --host opencode
opencode
```

检查结果应包含 `"status": "installed"`。在 OpenCode 对话框里输入 `/connect`，选择模型服务商并按提示授权。再输入 `/models` 选择可用模型。等技能加载完成后发送下面这句话。

> 请加载 youguo 技能，用静态模板做一款竖屏花园拼图，通关后可以续玩。请测试手机和桌面视口，给我本地试玩入口，暂不投稿。

[官方安装说明](https://opencode.ai/docs/) · [连接模型](https://opencode.ai/docs/providers/) · [技能用法](https://opencode.ai/docs/skills/)

## 可选方式 · 从 skills.sh 安装技能

上面使用的是游果 CLI 自带的技能。若更习惯 [skills.sh](https://skills.sh/mtn-cn/youguo-skills/youguo)，只需用对应的一行替换 `youguo skill --install`，保留游果 CLI。无需重复安装。此方式需要能访问 GitHub，部分环境还需要 Git。

| 工具        | 在终端执行对应的一行                                                   |
| ----------- | ---------------------------------------------------------------------- |
| Claude Code | `npx skills add mtn-cn/youguo-skills --skill youguo -g -a claude-code` |
| Codex       | `npx skills add mtn-cn/youguo-skills --skill youguo -g -a codex`       |
| OpenCode    | `npx skills add mtn-cn/youguo-skills --skill youguo -g -a opencode`    |

注意 Claude Code 的两个参数不同。游果命令用 `--host claude`，skills CLI 用 `-a claude-code`。

**OpenCode 的检查路径** 取决于安装方式。skills CLI 会把技能放进 OpenCode 也能读取的共享目录。此时默认检查可能显示 `missing`，请在 macOS 终端或 Windows PowerShell 指定目录检查。

```sh
youguo skill --host opencode --skills-dir "$HOME/.agents/skills"
```

## 第一次试玩与更新

- 如果安装时 AI 工具已打开，请重新启动并新建会话。看到 `conflict` 时先核对旧技能来源，保留原文件。
- 打开 AI 给出的本地试玩入口，实际完成一关。试着继续说「把第一关改简单一些，再做一次手机和桌面测试」。
- 本地制作无需游果投稿密钥。模型服务按所选服务商和账号规则使用。只在对应工具的授权界面输入凭据，勿将密钥发到对话、游戏目录或公开仓库。
- 用 `npm update -g youguo` 更新游果 CLI。链接到 CLI 的技能随之更新，从 [skills CLI](https://skills.sh/docs/cli) 安装的技能请通过原渠道更新。
